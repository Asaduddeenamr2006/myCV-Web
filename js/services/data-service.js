import { APP_CONFIG } from "../config/app-config.js";
import { CONTENT_TYPES } from "../data/content-types.js";
import { MockProvider } from "../data/providers/mock-provider.js";

// Public service contract. Add a server-backed provider here when available.
const providers = { mock: MockProvider };

function getProvider() {
  if (!Object.hasOwn(providers, APP_CONFIG.dataProvider)) {
    throw new Error("Unsupported data provider");
  }
  return providers[APP_CONFIG.dataProvider];
}

const methods = ["init", "getPersonalInfo", "updatePersonalInfo", "getPersonalInfoById", "getPageBySlug"];
for (const [singular, [, , plural]] of Object.entries(CONTENT_TYPES)) {
  methods.push(`get${plural}`, `get${singular}ById`, `create${singular}`, `update${singular}`, `delete${singular}`);
}

export const DataService = Object.fromEntries(
  methods.map(method => [method, async (...args) => getProvider()[method](...args)])
);
