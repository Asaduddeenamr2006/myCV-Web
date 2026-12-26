import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir, stat } from "node:fs/promises";
import { resolve, dirname, extname } from "node:path";
import { MOCK_DATA } from "../data/mock/content.js";

test("all JavaScript imports resolve without cycles", async () => {
  const visiting = new Set();
  const visited = new Set();
  async function visit(file) {
    if (visited.has(file)) return;
    assert.ok(!visiting.has(file), `Circular import: ${file}`);
    visiting.add(file);
    const source = await readFile(file, "utf8");
    for (const match of source.matchAll(/(?:import|export)\s+(?:[^"']*?\s+from\s*)?["'](\.[^"']+)["']/g)) {
      const dependency = resolve(dirname(file), match[1]);
      assert.equal(extname(dependency), ".js");
      await visit(dependency);
    }
    visiting.delete(file);
    visited.add(file);
  }
  async function walk(dir) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const file = resolve(dir, entry.name);
      if (entry.isDirectory()) await walk(file);
      else if (extname(file) === ".js") await visit(file);
    }
  }
  await walk(resolve("js"));
  await visit(resolve("data/mock/content.js"));
});

test("HTML references and mock media exist", async () => {
  const html = await readFile("index.html", "utf8");
  const paths = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(match => match[1])
    .filter(path => !path.startsWith("https://"));
  paths.push(MOCK_DATA.personalInfo.photo, MOCK_DATA.personalInfo.cvFile, ...MOCK_DATA.projects.map(p => p.image), "assets/icons/default.png");
  for (const path of paths) assert.ok((await stat(path)).isFile(), path);
});

test("placeholder PDF cross-reference offsets point to objects", async () => {
  const pdf = await readFile("assets/documents/cv.pdf", "latin1");
  assert.ok(pdf.startsWith("%PDF-"));
  const offset = Number(pdf.match(/startxref\s+(\d+)/)?.[1]);
  assert.equal(pdf.slice(offset, offset + 4), "xref");
  const entries = pdf.slice(offset).split("\n").slice(3, 8);
  entries.forEach((entry, index) => {
    const position = Number(entry.slice(0, 10));
    assert.ok(pdf.slice(position).startsWith(`${index + 1} 0 obj`));
  });
});
