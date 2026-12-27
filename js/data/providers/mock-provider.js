import { MOCK_DATA } from "../../../data/mock/content.js";
import { validateRecord } from "../schema.js";
import { CONTENT_TYPES } from "../content-types.js";

// The mock provider is intentionally in-memory. It is not an authorization boundary.
const store = structuredClone(MOCK_DATA);
const DELAY_MS = 400;
const delay = () => new Promise(resolve => setTimeout(resolve, DELAY_MS));
const clone = value => structuredClone(value);

function validate(model, record) {
  const result = validateRecord(model, record);
  if (!result.valid) throw new Error(result.errors.join(", "));
}

// Slugs must be unique among published pages so routes stay unambiguous.
function assertUniqueSlug(record) {
  const duplicate = store.pages.some(page => page.id !== record.id && page.slug === record.slug && page.published !== false);
  if (duplicate) throw new Error("Duplicate page slug");
}

function assertThemeReferences(model, record) {
  if (model === "page" && record.theme != null &&
      !store.themes.some(theme => theme.id === record.theme && theme.published !== false)) {
    throw new Error("Theme reference not found");
  }
  if (model === "theme" && record.isDefault) {
    if (record.published === false) throw new Error("Default theme must be published");
    if (store.themes.some(theme => theme.id !== record.id && theme.isDefault)) throw new Error("Duplicate default theme");
  }
}

function sortRecords(records, field) {
  return records.sort((a, b) => {
    if (Number.isFinite(a.order) || Number.isFinite(b.order)) {
      const difference = (a.order ?? Infinity) - (b.order ?? Infinity);
      if (difference) return difference;
    }
    if (field === "name") return a.name.localeCompare(b.name);
    if (field === "year") return b.year - a.year;
    return String(b[field] ?? "").localeCompare(String(a[field] ?? ""));
  });
}

export const MockProvider = {
  async init() {
    await delay();
    // Mock initialization has no external resources to open.
  },
  async getPersonalInfo() {
    await delay();
    return clone(store.personalInfo);
  },
  async updatePersonalInfo(updates) {
    if (!updates || typeof updates !== "object" || Array.isArray(updates)) throw new Error("Updates must be an object");
    const changes = clone(updates);
    await delay();
    const record = { ...store.personalInfo, ...changes, id: store.personalInfo.id, updatedAt: new Date().toISOString() };
    validate("personalInfo", record);
    store.personalInfo = record;
    return clone(record);
  },
  async getPersonalInfoById(id) {
    await delay();
    return clone(store.personalInfo.id === id ? store.personalInfo : null);
  },
};

for (const [singular, [model, collection, plural, sortField]] of Object.entries(CONTENT_TYPES)) {
  MockProvider[`get${plural}`] = async (options = {}) => {
    const { publishedOnly = true, pageId } = options ?? {};
    await delay();
    let records = store[collection].filter(record => !publishedOnly || record.published !== false);
    if (pageId !== undefined) records = records.filter(record => record.pageId === pageId);
    return sortRecords(clone(records), sortField);
  };
  MockProvider[`get${singular}ById`] = async id => {
    await delay();
    return clone(store[collection].find(record => record.id === id) ?? null);
  };
  MockProvider[`create${singular}`] = async input => {
    const record = clone(input);
    validate(model, record);
    if (model === "page") assertUniqueSlug(record);
    await delay();
    if (store[collection].some(item => item.id === record.id)) throw new Error(`Duplicate ${model} ID`);
    assertThemeReferences(model, record);
    const now = new Date().toISOString();
    record.createdAt ??= now;
    record.updatedAt = now;
    store[collection].push(record);
    return clone(record);
  };
  MockProvider[`update${singular}`] = async (id, updates) => {
    if (!updates || typeof updates !== "object" || Array.isArray(updates)) throw new Error("Updates must be an object");
    const changes = clone(updates);
    await delay();
    const index = store[collection].findIndex(record => record.id === id);
    if (index < 0) throw new Error(`${model} not found`);
    const record = { ...store[collection][index], ...changes, id, updatedAt: new Date().toISOString() };
    validate(model, record);
    assertThemeReferences(model, record);
    if (model === "theme" && record.published === false && store.pages.some(page => page.theme === id)) {
      throw new Error("Theme is referenced by a page");
    }
    if (model === "page") assertUniqueSlug(record);
    store[collection][index] = record;
    return clone(record);
  };
  MockProvider[`delete${singular}`] = async id => {
    await delay();
    const index = store[collection].findIndex(record => record.id === id);
    if (index < 0) throw new Error(`${model} not found`);
    if (model === "theme" && (store[collection][index].isDefault || store.pages.some(page => page.theme === id))) {
      throw new Error("Theme is in use");
    }
    return clone(store[collection].splice(index, 1)[0]);
  };
}

// Resolves a public route: only published pages are addressable by slug.
MockProvider.getPageBySlug = async slug => {
  await delay();
  const page = store.pages.find(record => record.slug === slug && record.published !== false);
  return clone(page ?? null);
};
