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
};

for (const [singular, [model, collection, plural, sortField]] of Object.entries(CONTENT_TYPES)) {
  MockProvider[`get${plural}`] = async ({ publishedOnly = true } = {}) => {
    await delay();
    const records = clone(store[collection]).filter(record => !publishedOnly || record.published !== false);
    return sortRecords(records, sortField);
  };
  MockProvider[`get${singular}ById`] = async id => {
    await delay();
    return clone(store[collection].find(record => record.id === id) ?? null);
  };
  MockProvider[`create${singular}`] = async input => {
    const record = clone(input);
    validate(model, record);
    await delay();
    if (store[collection].some(item => item.id === record.id)) throw new Error(`Duplicate ${model} ID`);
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
    store[collection][index] = record;
    return clone(record);
  };
  MockProvider[`delete${singular}`] = async id => {
    await delay();
    const index = store[collection].findIndex(record => record.id === id);
    if (index < 0) throw new Error(`${model} not found`);
    return clone(store[collection].splice(index, 1)[0]);
  };
}
