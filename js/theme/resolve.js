import { DEFAULT_THEME } from "./default-theme.js";
import { COLOR_TOKENS } from "./fields.js";
import { validateAppearance } from "./validation.js";

// Read the existing CSS palette without duplicating its values in JavaScript.
export function readSystemColors(root = globalThis.document?.documentElement) {
  if (!root || typeof globalThis.getComputedStyle !== "function") return {};
  const style = getComputedStyle(root);
  return {
    ...Object.fromEntries(Object.entries(COLOR_TOKENS).map(([key, name]) => [key, style.getPropertyValue(name).trim()])),
    buttonText: style.getPropertyValue("--color-btn-primary-text").trim(),
  };
}

// Groups contain scalar values. Copy each group so partial overrides never
// mutate the defaults or another page/section's configuration.
function mergeLayers(layers) {
  const result = {};
  for (const layer of layers) {
    for (const [group, fields] of Object.entries(layer)) {
      result[group] = { ...result[group], ...fields };
    }
  }
  return result;
}

export function resolveAppearance({ theme = DEFAULT_THEME, pageTheme = {}, page = {}, section = {} } = {}, options = {}) {
  if (!theme || !["id", "name", "description"].every(key => typeof theme[key] === "string" && theme[key].trim())) {
    return { valid: false, errors: [{ path: "theme", code: "required", message: "Theme metadata is required" }] };
  }
  const layers = [DEFAULT_THEME.appearance, theme.appearance, pageTheme, page, section];
  const errors = [];
  for (const [index, layer] of layers.entries()) {
    const result = validateAppearance(layer);
    if (!result.valid) errors.push(...result.errors.map(error => ({ ...error, layer: ["defaults", "theme", "pageTheme", "page", "section"][index] })));
  }
  if (errors.length) return { valid: false, errors };
  const value = mergeLayers(layers);
  const result = validateAppearance(value, { complete: true, systemColors: options.systemColors ?? readSystemColors() });
  return result.valid ? { valid: true, value, errors: [] } : { valid: false, errors: result.errors };
}

// Explicit theme references must resolve to a published record.
export function selectTheme(themes, reference) {
  const available = themes.filter(theme => theme && theme.published !== false);
  const matches = reference == null ? available.filter(theme => theme.isDefault) : available.filter(theme => theme.id === reference);
  if (matches.length !== 1) {
    return { valid: false, errors: [{ path: "theme", code: "reference", message: "Theme reference is missing or ambiguous" }] };
  }
  return { valid: true, value: matches[0], errors: [] };
}

export function resolvePageAppearance(page, themes) {
  const global = selectTheme(themes, null);
  if (!global.valid) return global;
  const selected = page.theme == null ? null : selectTheme(themes, page.theme);
  if (selected && !selected.valid) return selected;
  return resolveAppearance({
    theme: global.value,
    pageTheme: selected?.value.appearance ?? {},
    page: page.appearance ?? {},
  });
}
