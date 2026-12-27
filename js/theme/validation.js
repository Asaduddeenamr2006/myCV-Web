import { COLOR_TOKENS, THEME_FIELDS } from "./fields.js";

const plainObject = value => value !== null && typeof value === "object" &&
  (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);
const hexColor = value => typeof value === "string" && /^#[\da-f]{6}$/i.test(value);
const localImage = value => typeof value === "string" &&
  /^assets\/images\/(?:[\w-]+\/)*[\w-]+\.(?:jpe?g|png|webp|avif)$/i.test(value);

export function validateAppearance(value, { complete = false, systemColors = {} } = {}) {
  const errors = [];
  const issue = (path, code, message) => errors.push({ path, code, message });
  if (!plainObject(value)) {
    issue("appearance", "type", "Expected an appearance object");
    return { valid: false, errors };
  }
  for (const group of Object.keys(value)) {
    if (!Object.hasOwn(THEME_FIELDS, group)) {
      issue(group, "unknown", "Unknown appearance group");
      continue;
    }
    if (!plainObject(value[group])) {
      issue(group, "type", "Expected an object");
      continue;
    }
    for (const [key, item] of Object.entries(value[group])) {
      const path = `${group}.${key}`;
      if (!Object.hasOwn(THEME_FIELDS[group], key)) {
        issue(path, "unknown", "Unknown appearance property");
        continue;
      }
      const [, rule] = THEME_FIELDS[group][key];
      let valid;
      if (group === "colors") {
        valid = hexColor(item) || (typeof item === "string" && Object.hasOwn(COLOR_TOKENS, item) &&
          (item !== "@border" || key === "border"));
      } else if (rule === "image") valid = item === "" || localImage(item);
      else if (rule === "opacity") valid = Number.isFinite(item) && item >= 0.85 && item <= 1;
      else if (rule === "width") valid = item === "default" || (Number.isInteger(item) && item >= 720 && item <= 1440);
      else valid = typeof item === "string" && Object.hasOwn(rule, item);
      if (!valid) issue(path, "value", "Value is outside the allowed theme presets");
    }
  }
  if (complete) {
    for (const [group, fields] of Object.entries(THEME_FIELDS)) {
      for (const key of Object.keys(fields)) {
        if (!plainObject(value[group]) || !Object.hasOwn(value[group], key)) {
          issue(`${group}.${key}`, "required", "Missing appearance property");
        }
      }
    }
    if (value.background?.type === "image" && !localImage(value.background.image)) {
      issue("background.image", "required", "An approved local image is required");
    }
    // Compare opaque hex values when the system tokens can be resolved.
    const color = item => hexColor(item) ? item : systemColors[item];
    for (const foreground of ["text", "muted", "primary", "secondary", "accent"]) {
      for (const background of ["background", "surface"]) {
        const a = color(value.colors?.[foreground]);
        const b = color(value.colors?.[background]);
        if (hexColor(a) && hexColor(b) && contrast(a, b) < 4.5) {
          issue(`colors.${foreground}`, "contrast", `Contrast with ${background} must be at least 4.5:1`);
        }
      }
    }
  }
  return { valid: errors.length === 0, errors };
}

export function contrast(a, b) {
  function luminance(hex) {
    const rgb = hex.slice(1).match(/../g).map(part => parseInt(part, 16) / 255)
      .map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
  }
  const x = luminance(a), y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
