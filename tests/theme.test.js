import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { DEFAULT_THEME } from "../js/theme/default-theme.js";
import { COLOR_TOKENS } from "../js/theme/fields.js";
import { validateAppearance } from "../js/theme/validation.js";
import { resolveAppearance, resolvePageAppearance, selectTheme } from "../js/theme/resolve.js";
import { applyAppearance, clearAppearance, toCssVariables } from "../js/theme/css-variables.js";
import { validateRecord } from "../js/data/schema.js";
import { DataService } from "../js/services/data-service.js";

const css = await readFile("css/base/variables.css", "utf8");
const systemColors = Object.fromEntries(Object.entries(COLOR_TOKENS).map(([key, name]) =>
  [key, css.match(new RegExp(`${name}:\\s*(#[\\da-f]{6})`, "i"))?.[1]]));

test("theme validation rejects unsafe, malformed and incomplete values", () => {
  assert.equal(validateRecord("theme", DEFAULT_THEME).valid, true);
  assert.equal(validateAppearance(DEFAULT_THEME.appearance, { complete: true, systemColors }).valid, true);
  for (const appearance of [
    { colors: { text: "red; background: url(javascript:alert(1))" } },
    { colors: { background: "#abc" } },
    { surface: { opacity: -1 } }, { surface: { opacity: 1.1 } },
    { surface: { glass: "blur(90px)" } },
    { background: { type: "video" } },
    { background: { image: "https://example.com/image.png" } },
    { background: { image: "assets/images/../secret.png" } },
    { typography: { fontFamily: "url(https://example.com)" } },
    { layout: { contentWidth: 5000 } }, { unknown: {} },
  ]) {
    const result = validateAppearance(appearance);
    assert.equal(result.valid, false, JSON.stringify(appearance));
    assert.ok(result.errors[0].path && result.errors[0].code);
  }
  assert.equal(validateAppearance({}, { complete: true }).valid, false);
  assert.equal(resolveAppearance({ section: { background: { type: "image" } } }).valid, false);
  assert.equal(resolveAppearance({ page: { colors: { text: "#16112a" } } }, { systemColors }).valid, false);
  assert.equal(validateRecord("theme", { id: "x", appearance: {} }).valid, false);
});

test("partial layers inherit in order without mutating inputs", () => {
  const theme = structuredClone(DEFAULT_THEME);
  const pageTheme = { typography: { align: "center" }, layout: { gridGap: "relaxed" } };
  const page = { typography: { align: "end" }, surface: { radius: "sm" } };
  const section = { typography: { align: "start" }, surface: { glass: "subtle" } };
  const before = structuredClone({ theme, pageTheme, page, section });
  const result = resolveAppearance({ theme, pageTheme, page, section }, { systemColors });
  assert.equal(result.valid, true);
  assert.equal(result.value.typography.align, "start");
  assert.equal(result.value.surface.radius, "sm");
  assert.equal(result.value.surface.glass, "subtle");
  assert.equal(result.value.layout.gridGap, "relaxed");
  assert.equal(result.value.colors.background, "@background");
  assert.deepEqual({ theme, pageTheme, page, section }, before);
  result.value.colors.text = "#ffffff";
  assert.deepEqual({ theme, pageTheme, page, section }, before);
});

test("theme references must resolve to a published, unambiguous theme", () => {
  const alternate = { id: "alternate", name: "Alternate", description: "Page preset", appearance: { surface: { radius: "sm" } } };
  assert.equal(selectTheme([DEFAULT_THEME], "missing").valid, false);
  assert.equal(selectTheme([DEFAULT_THEME, DEFAULT_THEME], null).valid, false);
  assert.equal(resolvePageAppearance({ theme: "alternate", appearance: { surface: { glass: "medium" } } },
    [DEFAULT_THEME, { ...alternate, published: false }]).valid, false);
  const resolved = resolvePageAppearance({ theme: "alternate", appearance: { surface: { glass: "medium" } } }, [DEFAULT_THEME, alternate]);
  assert.equal(resolved.value.surface.radius, "sm");
  assert.equal(resolved.value.surface.glass, "medium");
});

function scope() {
  const properties = new Map(), attributes = new Map(), classes = new Set();
  return {
    properties, attributes, classes,
    style: { setProperty: (k, v) => properties.set(k, v), removeProperty: k => properties.delete(k) },
    setAttribute: (k, v) => attributes.set(k, v), removeAttribute: k => attributes.delete(k),
    classList: { add: k => classes.add(k), remove: k => classes.delete(k) },
  };
}

test("CSS mapping is bounded and clearing restores inheritance", () => {
  const resolved = resolveAppearance().value;
  const mapped = toCssVariables(resolved, { systemColors });
  assert.equal(mapped.valid, true);
  assert.equal(mapped.variables["--appearance-background"], "var(--color-bg)");
  assert.equal(mapped.variables["--appearance-width"], "var(--container-max)");
  const target = scope();
  target.style.setProperty("--other", "keep");
  assert.equal(applyAppearance(target, resolved).valid, true);
  assert.equal(target.attributes.get("data-appearance-glass"), "none");
  const snapshot = new Map(target.properties);
  assert.equal(applyAppearance(target, { ...resolved, colors: { text: "url(evil)" } }).valid, false);
  assert.deepEqual(target.properties, snapshot);
  clearAppearance(target);
  assert.deepEqual([...target.properties], [["--other", "keep"]]);
  assert.equal(target.attributes.size, 0);
  assert.equal(target.classes.size, 0);
});

test("mock provider protects referenced themes and the default", async () => {
  await assert.rejects(DataService.createPage({
    id: "bad-theme-page", slug: "bad-theme-page", title: "Invalid", theme: "missing-theme",
  }), /Theme reference/);
  await assert.rejects(DataService.createTheme({
    id: "second-default", name: "Second", description: "Duplicate default",
    isDefault: true, appearance: {},
  }), /Duplicate default/);
  await DataService.createTheme({
    id: "test-theme", name: "Test", description: "Page theme",
    published: true, appearance: { background: { type: "gradient", gradient: "violet" } },
  });
  try {
    await DataService.createPage({ id: "theme-page", slug: "theme-page", title: "Theme", theme: "test-theme" });
    await assert.rejects(DataService.deleteTheme("test-theme"), /in use/);
    await assert.rejects(DataService.updateTheme("test-theme", { published: false }), /referenced/);
  } finally {
    await DataService.deletePage("theme-page").catch(() => {});
    await DataService.deleteTheme("test-theme");
  }
});
