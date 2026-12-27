import test from "node:test";
import assert from "node:assert/strict";
import { validateRecord } from "../js/data/schema.js";
import { hasRenderer, resolveRenderer, registerRenderer, listRendererTypes } from "../js/renderers/registry.js";
import { composePage, composeSection } from "../js/pages/compose.js";
import { DataService } from "../js/services/data-service.js";
import { getSkillsByCategory, getCvData, getSocialLinks } from "../js/services/content-access.js";
import { resolveRoute } from "../js/app/router.js";
import { MOCK_DATA } from "../data/mock/content.js";

// Minimal DOM stub so renderer and composition code can run under Node.
function fakeElement(tagName, className) {
  return {
    tagName,
    className: className || "",
    id: null,
    children: [],
    attributes: {},
    href: "",
    textContent: "",
    style: { setProperty() {} },
    setAttribute(name, value) {
      this.attributes[name] = value;
      if (name === "id") this.id = value;
    },
    hasAttribute(name) {
      if (name === "href") return Boolean(this.href);
      return name in this.attributes;
    },
    appendChild(child) {
      this.children.push(child);
      return child;
    },
    querySelector() {
      return fakeElement("div", "");
    },
    classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
  };
}

globalThis.document = {
  createElement: fakeElement,
  createDocumentFragment() {
    return { children: [], appendChild(child) { this.children.push(child); } };
  },
  createTextNode: text => ({ textContent: text }),
};

test("new Phase 3B models validate", () => {
  assert.equal(validateRecord("page", { id: "p1", slug: "about", title: "About" }).valid, true);
  assert.equal(validateRecord("page", { id: "p", slug: "Bad Slug", title: "x" }).valid, false);
  assert.equal(validateRecord("section", { id: "s1", pageId: "p1", type: "hero", order: 1, contentRefs: [{ collection: "skills", id: "skill-1" }] }).valid, true);
  assert.equal(validateRecord("section", { id: "s", pageId: "p", type: "hero", contentRefs: [{ collection: "skills" }] }).valid, false);
  assert.equal(validateRecord("contentBlock", { id: "b1", type: "list", payload: { items: [] } }).valid, true);
  assert.equal(validateRecord("contentBlock", { id: "b", type: "list", payload: "nope" }).valid, false);
  assert.equal(validateRecord("skillGroup", { id: "g1", title: "Languages", skillIds: ["skill-1"] }).valid, true);
  assert.equal(validateRecord("skillGroup", { id: "g", title: "x", skillIds: "y" }).valid, false);
  assert.equal(validateRecord("certification", { id: "c1", title: "X", issuer: "Y", year: 2020 }).valid, true);
  assert.equal(validateRecord("certification", { id: "c", title: "X", issuer: "Y" }).valid, false);
});

test("renderer registry rejects duplicates and resolves known types", () => {
  assert.equal(hasRenderer("hero"), true);
  assert.equal(hasRenderer("split-layout"), true);
  assert.equal(resolveRenderer("does-not-exist"), null);
  assert.throws(() => registerRenderer("hero", { render() {} }), /Duplicate/);
  assert.throws(() => registerRenderer("", { render() {} }), TypeError);
  assert.ok(listRendererTypes().includes("rich-text"));
  assert.ok(listRendererTypes().includes("timeline"));
});

test("mock Phase 3B records conform to the models", () => {
  for (const record of MOCK_DATA.pages) assert.equal(validateRecord("page", record).valid, true, record.id);
  for (const record of MOCK_DATA.sections) assert.equal(validateRecord("section", record).valid, true, record.id);
  for (const record of MOCK_DATA.contentBlocks) assert.equal(validateRecord("contentBlock", record).valid, true, record.id);
  for (const record of MOCK_DATA.skillGroups) assert.equal(validateRecord("skillGroup", record).valid, true, record.id);
  for (const record of MOCK_DATA.certifications) assert.equal(validateRecord("certification", record).valid, true, record.id);
});

test("compose home page renders ordered visible sections", async () => {
  const fragment = await composePage("page-home");
  assert.ok(fragment);
  assert.deepEqual(fragment.children.map(el => el.id), ["home", "about", "skills", "projects", "experience", "education", "courses", "notes", "cv", "contact"]);
});

test("compose respects visibility and renders safe unknown-type fallback", async () => {
  const page = await DataService.createPage({ id: "test-page-1", slug: "test-page-1", title: "Test", order: 0, enabled: true, published: true });
  try {
    await DataService.createSection({ id: "test-sec-hidden", pageId: page.id, type: "list", order: 1, enabled: false, published: true });
    await DataService.createSection({ id: "test-sec-unknown", pageId: page.id, type: "does-not-exist", order: 2, enabled: true, published: true });
    const fragment = await composePage("test-page-1");
    assert.equal(fragment.children.length, 1);
    assert.equal(fragment.children[0].className, "section section--unknown");
    assert.ok(fragment.children[0].children[0].textContent.includes("Unknown section type"));
  } finally {
    await DataService.deleteSection("test-sec-unknown");
    await DataService.deleteSection("test-sec-hidden");
    await DataService.deletePage("test-page-1");
  }
});

test("page slugs are unique among published pages", async () => {
  await assert.rejects(DataService.createPage({ id: "test-dup-slug", slug: "about", title: "dup", order: 0 }), /Duplicate page slug/);
});

test("sections support reorder, hide and show through service operations", async () => {
  const page = await DataService.createPage({ id: "test-page-ops", slug: "test-page-ops", title: "Ops", order: 0, enabled: true, published: true });
  try {
    await DataService.createSection({ id: "ops-a", pageId: page.id, type: "list", order: 1, enabled: true, published: true });
    await DataService.createSection({ id: "ops-b", pageId: page.id, type: "list", order: 2, enabled: true, published: true });
    await DataService.updateSection("ops-a", { order: 2 });
    await DataService.updateSection("ops-b", { order: 1 });
    await DataService.updateSection("ops-b", { enabled: false });
    const sections = await DataService.getSections({ pageId: page.id });
    sections.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    assert.deepEqual(sections.map(s => s.id), ["ops-b", "ops-a"]);
    assert.equal(sections.filter(s => s.enabled !== false).length, 1);
    await DataService.updateSection("ops-b", { enabled: true });
    assert.equal((await DataService.getSectionById("ops-b")).enabled, true);
  } finally {
    await DataService.deleteSection("ops-a");
    await DataService.deleteSection("ops-b");
    await DataService.deletePage("test-page-ops");
  }
});

test("skills can be filtered by category through access patterns", async () => {
  const languages = await getSkillsByCategory("Languages");
  assert.deepEqual(languages.map(s => s.id).sort(), ["skill-1", "skill-4"]);
  const cv = await getCvData();
  assert.ok(cv.personalInfo && Array.isArray(cv.skills) && Array.isArray(cv.projects) && Array.isArray(cv.certifications));
  const links = await getSocialLinks();
  assert.equal(links.length, 4);
});

test("router resolves hashes", () => {
  const original = globalThis.window;
  globalThis.window = { location: { hash: "#/about" } };
  assert.deepEqual(resolveRoute(), { kind: "page", slug: "about" });
  globalThis.window = { location: { hash: "#projects" } };
  assert.deepEqual(resolveRoute(), { kind: "home", slug: null });
  globalThis.window = original;
});
