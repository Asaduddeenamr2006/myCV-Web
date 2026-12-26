import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";

async function cssFiles(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await cssFiles(path));
    else if (entry.name.endsWith(".css")) files.push(path);
  }
  return files;
}

test("CSS shared custom properties are defined or have a fallback", async () => {
  const source = (await Promise.all((await cssFiles("css")).map(file => readFile(file, "utf8")))).join("\n");
  const definitions = new Set([...source.matchAll(/(--[\w-]+)\s*:/g)].map(match => match[1]));
  const missing = [...source.matchAll(/var\((--[\w-]+)\s*([,)])/g)]
    .filter(([, name, delimiter]) => delimiter === ")" && !definitions.has(name))
    .map(([, name]) => name);
  assert.deepEqual([...new Set(missing)], []);
});

test("dim text meets normal-text contrast on the shared surfaces", async () => {
  const tokens = await readFile("css/base/variables.css", "utf8");
  const color = name => tokens.match(new RegExp(`--${name}:\\s*#([\\da-f]{6})`, "i"))?.[1];
  function luminance(hex) {
    const channels = hex.match(/../g).map(part => parseInt(part, 16) / 255)
      .map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  }
  const foreground = luminance(color("color-fg-dim"));
  for (const name of ["color-bg", "color-bg-subtle", "color-bg-card", "color-bg-hover"]) {
    const background = luminance(color(name));
    assert.ok((Math.max(foreground, background) + 0.05) / (Math.min(foreground, background) + 0.05) >= 4.5, name);
  }
});

test("both pages use the original PNG for branding and favicon", async () => {
  const png = await readFile("assets/icons/elegant-flow.png");
  assert.equal(png.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  assert.equal(png.readUInt32BE(16), png.readUInt32BE(20));
  for (const page of ["index.html", "design-system-preview.html"]) {
    const html = await readFile(page, "utf8");
    assert.match(html, /rel="icon"[^>]+href="assets\/icons\/elegant-flow\.png"/);
    assert.match(html, /class="logo"[^>]+src="assets\/icons\/elegant-flow\.png"[^>]+alt="Elegant Flow"/);
  }
});
