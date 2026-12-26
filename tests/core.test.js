import test from "node:test";
import assert from "node:assert/strict";
import { safeUrl, emailUrl } from "../js/utils/urls.js";
import { validateRecord } from "../js/data/schema.js";
import { MOCK_DATA } from "../data/mock/content.js";
import { DataService } from "../js/services/data-service.js";
import { APP_CONFIG } from "../js/config/app-config.js";

test("URL policy permits web paths and rejects executable or ambiguous destinations", () => {
  for (const url of ["https://example.com/a", "http://example.com", "assets/a.jpg", "#projects"]) assert.equal(safeUrl(url), url);
  for (const url of ["javascript:alert(1)", "data:text/html,x", "//evil.test", "https:\\\\evil.test", "java\nscript:alert(1)", "file:///tmp/a", null]) assert.equal(safeUrl(url), null);
  assert.equal(emailUrl("hello@example.com"), "mailto:hello@example.com");
  assert.equal(emailUrl("hello@example.com?subject=x"), null);
});

test("mock records conform to the models", () => {
  for (const [model, key] of Object.entries({ personalInfo: "personalInfo", project: "projects", skill: "skills", experience: "experience", education: "education", course: "courses", note: "notes" })) {
    for (const record of Array.isArray(MOCK_DATA[key]) ? MOCK_DATA[key] : [MOCK_DATA[key]]) {
      assert.deepEqual(validateRecord(model, record), { valid: true, errors: [] }, model);
    }
  }
  assert.equal(validateRecord("project", null).valid, false);
  assert.equal(validateRecord("skill", { ...MOCK_DATA.skills[0], level: 101 }).valid, false);
  assert.equal(validateRecord("project", { ...MOCK_DATA.projects[0], liveUrl: "javascript:alert(1)" }).valid, false);
  assert.equal(validateRecord("project", { ...MOCK_DATA.projects[0], technologies: "JS" }).valid, false);
});

test("CRUD validates atomically, isolates copies and filters drafts", async () => {
  const project = { ...MOCK_DATA.projects[0], id: "test-project", published: false };
  await DataService.createProject(project);
  await assert.rejects(DataService.createProject(project), /Duplicate/);
  await assert.rejects(DataService.updateProject(project.id, { title: "" }), /Missing/);
  const copy = await DataService.getProjectById(project.id);
  assert.equal(copy.title, project.title);
  copy.technologies.push("mutated");
  assert.deepEqual((await DataService.getProjectById(project.id)).technologies, project.technologies);
  assert.equal((await DataService.getProjects()).some(p => p.id === project.id), false);
  await DataService.updateProject(project.id, { published: true });
  assert.equal((await DataService.getProjects()).some(p => p.id === project.id), true);
  await DataService.deleteProject(project.id);
  assert.equal(await DataService.getProjectById(project.id), null);
});

test("unsupported providers fail explicitly", async () => {
  const original = APP_CONFIG.dataProvider;
  try {
    APP_CONFIG.dataProvider = "supabase";
    await assert.rejects(DataService.init(), /Unsupported/);
  } finally {
    APP_CONFIG.dataProvider = original;
  }
});

test("each collection supports validated writes", async () => {
  const types = [
    ["Skill", "skills"], ["Experience", "experience"], ["Education", "education"],
    ["Course", "courses"], ["Note", "notes"],
  ];
  await Promise.all(types.map(async ([type, key]) => {
    const source = Array.isArray(MOCK_DATA[key]) ? MOCK_DATA[key][0] : MOCK_DATA[key];
    const record = { ...source, id: `test-${type}` };
    await DataService[`create${type}`](record);
    await assert.rejects(DataService[`update${type}`](record.id, { published: "yes" }), /Invalid/);
    await DataService[`update${type}`](record.id, { published: false });
    await DataService[`delete${type}`](record.id);
    assert.equal(await DataService[`get${type}ById`](record.id), null);
  }));
  const before = await DataService.getPersonalInfo();
  await assert.rejects(DataService.updatePersonalInfo({ email: "invalid" }), /Invalid/);
  assert.deepEqual(await DataService.getPersonalInfo(), before);
});
