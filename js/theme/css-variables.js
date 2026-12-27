import { THEME_FIELDS } from "./fields.js";
import { contrast, validateAppearance } from "./validation.js";
import { readSystemColors, resolveAppearance } from "./resolve.js";

const managedScopes = new WeakMap();

export function toCssVariables(appearance, { systemColors = readSystemColors(), baseUrl = globalThis.document?.baseURI } = {}) {
  const validation = validateAppearance(appearance, { complete: true, systemColors });
  if (!validation.valid) return { valid: false, errors: validation.errors };
  const variables = {};
  for (const [group, fields] of Object.entries(THEME_FIELDS)) {
    for (const [key, [name, rule]] of Object.entries(fields)) {
      if (!name) continue;
      const value = appearance[group][key];
      if (group === "colors") variables[name] = value.startsWith("@") ? rule[value] : value;
      else if (rule === "image") {
        if (!value) variables[name] = "none";
        else {
          let path = value;
          if (baseUrl) {
            let url;
            try { url = new URL(value, baseUrl); } catch { /* rejected below */ }
            if (!url || !["http:", "https:"].includes(url.protocol)) {
              return { valid: false, errors: [{ path: "background.image", code: "url", message: "A web base URL is required" }] };
            }
            path = url.href;
          }
          variables[name] = `url("${path}")`;
        }
      }
      else if (rule === "width") variables[name] = value === "default" ? "var(--container-max)" : `${value}px`;
      else if (rule === "opacity") variables[name] = String(value);
      else variables[name] = rule[value];
    }
  }
  const secondary = appearance.colors.secondary;
  const fill = secondary.startsWith("@") ? systemColors[secondary] : secondary;
  const dark = /^#[\da-f]{6}$/i.test(systemColors.buttonText ?? "") ? systemColors.buttonText : "#1a1430";
  variables["--appearance-button-text"] = "var(--color-btn-primary-text)";
  if (/^#[\da-f]{6}$/i.test(fill ?? "")) {
    const lightContrast = contrast(fill, "#ffffff");
    const darkContrast = contrast(fill, dark);
    if (lightContrast > darkContrast) variables["--appearance-button-text"] = "#ffffff";
    if (Math.max(lightContrast, darkContrast) < 4.5) variables["--appearance-button-text"] = "#000000";
  }
  return { valid: true, variables, errors: [] };
}

// Remove only the variables and attributes installed by this module.
export function clearAppearance(element) {
  const previous = managedScopes.get(element);
  if (!previous) return;
  for (const name of previous.variables) element.style.removeProperty?.(name);
  for (const name of previous.attributes) element.removeAttribute?.(name);
  element.classList.remove("appearance-scope");
  managedScopes.delete(element);
}

export function applyAppearance(element, appearance) {
  const result = toCssVariables(appearance);
  if (!result.valid) return result;
  clearAppearance(element);
  for (const [name, value] of Object.entries(result.variables)) element.style.setProperty(name, value);
  const attributes = {
    "data-appearance-background": appearance.background.type,
    "data-appearance-gradient": appearance.background.gradient,
    "data-appearance-glass": appearance.surface.glass,
    "data-appearance-surface": appearance.surface.variant,
    "data-appearance-align": appearance.typography.align,
  };
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  element.classList.add("appearance-scope");
  managedScopes.set(element, { variables: Object.keys(result.variables), attributes: Object.keys(attributes) });
  return result;
}

// The caller chooses the application root; no public routing is enabled here.
export function applyGlobalTheme(root, theme) {
  const resolved = resolveAppearance({ theme });
  return resolved.valid ? applyAppearance(root, resolved.value) : resolved;
}
