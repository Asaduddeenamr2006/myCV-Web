// Data models and validation.
// Defines the schema for every content type managed by the system.
// Future Admin Dashboard uses these same models for create/update validation.

import { safeUrl, emailUrl } from "../utils/urls.js";
import { validateAppearance } from "../theme/validation.js";

export const DATA_MODELS = {
  personalInfo: {
    required: ["id", "name", "title", "bio", "email", "location", "photo"],
    optional: ["phone", "website", "summary", "cvFile", "socialLinks"],
  },

  project: {
    required: ["id", "title", "description", "image", "technologies"],
    optional: ["liveUrl", "repositoryUrl", "featured", "published", "createdAt", "updatedAt"],
  },

  skill: {
    required: ["id", "name", "category", "level"],
    optional: ["icon", "yearsOfExperience", "published"],
  },

  experience: {
    required: ["id", "company", "role", "startDate", "endDate", "description"],
    optional: ["location", "technologies", "current", "published"],
  },

  education: {
    required: ["id", "institution", "degree", "fieldOfStudy", "startDate", "endDate"],
    optional: ["location", "grade", "description", "published"],
  },

  course: {
    required: ["id", "title", "provider", "platform", "year"],
    optional: ["description", "certificateUrl", "published"],
  },

  certification: {
    required: ["id", "title", "issuer", "year"],
    optional: ["date", "credentialUrl", "description", "order", "published", "createdAt", "updatedAt"],
  },

  note: {
    required: ["id", "title", "content", "excerpt", "date"],
    optional: ["tags", "published", "readTime"],
  },

  // Phase 3B — Page Composition Engine.
  page: {
    required: ["id", "slug", "title"],
    optional: ["description", "theme", "appearance", "settings", "order", "enabled", "published", "createdAt", "updatedAt"],
  },

  section: {
    required: ["id", "pageId", "type"],
    optional: ["title", "description", "icon", "order", "enabled", "published", "layout", "designOverrides", "content", "contentRefs", "createdAt", "updatedAt"],
  },

  contentBlock: {
    required: ["id", "type", "payload"],
    optional: ["title", "order", "published", "settings", "createdAt", "updatedAt"],
  },

  skillGroup: {
    required: ["id", "title"],
    optional: ["icon", "description", "order", "layout", "skillIds", "published", "createdAt", "updatedAt"],
  },

  mediaAsset: {
    required: ["id", "type", "url"],
    optional: ["provider", "alt", "caption", "aspectRatio", "displayMode", "fallback", "lazy", "published", "order", "createdAt", "updatedAt"],
  },

  theme: {
    required: ["id", "name", "description", "appearance"],
    optional: ["isDefault", "published", "createdAt", "updatedAt"],
  },
};

const OBJECT_FIELDS = new Set(["layout", "designOverrides", "settings"]);
const STRING_LIST_FIELDS = new Set(["technologies", "tags", "skillIds"]);
const REFERENCE_LIST_FIELDS = new Set(["contentRefs"]);
const BOOLEAN_FIELDS = new Set(["published", "featured", "current", "enabled", "lazy", "isDefault"]);
const NUMBER_FIELDS = new Set(["level", "year", "yearsOfExperience", "order"]);
const URL_FIELDS = new Set(["image", "photo", "website", "cvFile", "liveUrl", "repositoryUrl", "certificateUrl", "credentialUrl", "url", "fallback"]);

// Validates a record against its model definition.
// Returns { valid: true } or { valid: false, errors: [...] }.
export function validateRecord(modelName, record) {
  const model = Object.hasOwn(DATA_MODELS, modelName) ? DATA_MODELS[modelName] : null;
  if (!model) {
    return { valid: false, errors: [`Unknown model: ${modelName}`] };
  }

  if (!record || typeof record !== "object" || Array.isArray(record)) {
    return { valid: false, errors: ["Record must be an object"] };
  }
  const errors = [];
  for (const field of model.required) {
    if (record[field] === undefined || record[field] === null || record[field] === "") {
      errors.push(`Missing required field: ${field}`);
    }
  }
  const allowed = new Set([...model.required, ...model.optional, "order", "createdAt", "updatedAt"]);
  for (const [field, value] of Object.entries(record)) {
    if (!allowed.has(field)) {
      errors.push(`Unknown field: ${field}`);
      continue;
    }
    if (value === null || value === undefined) {
      if (model.required.includes(field)) errors.push(`Invalid field: ${field}`);
      continue;
    }
    if (field === "appearance" || field === "designOverrides") {
      const result = validateAppearance(value);
      if (!result.valid) errors.push(...result.errors.map(error => `${field}.${error.path}: ${error.message}`));
    } else if (field === "content") {
      // note.content is a plain string; section.content is a typed inline payload.
      if (modelName === "note" && typeof value !== "string") errors.push("Invalid field: content");
      else if (modelName !== "note" && typeof value !== "object") errors.push("Invalid field: content");
    } else if (field === "payload") {
      if (typeof value !== "object") errors.push("Invalid field: payload");
    } else if (STRING_LIST_FIELDS.has(field)) {
      if (!Array.isArray(value) || !value.every(item => typeof item === "string")) errors.push(`Invalid list: ${field}`);
    } else if (REFERENCE_LIST_FIELDS.has(field)) {
      if (!Array.isArray(value) || !value.every(item => item && typeof item === "object" && !Array.isArray(item) && typeof item.collection === "string" && typeof item.id === "string")) {
        errors.push(`Invalid references: ${field}`);
      }
    } else if (OBJECT_FIELDS.has(field)) {
      if (typeof value !== "object" || Array.isArray(value)) errors.push(`Invalid field: ${field}`);
    } else if (BOOLEAN_FIELDS.has(field)) {
      if (typeof value !== "boolean") errors.push(`Invalid boolean: ${field}`);
    } else if (NUMBER_FIELDS.has(field)) {
      if (typeof value !== "number" || !Number.isFinite(value) || (field === "level" && (value < 0 || value > 100))) errors.push(`Invalid number: ${field}`);
    } else if (field === "socialLinks") {
      if (typeof value !== "object" || Array.isArray(value) || !Object.values(value).every(link => safeUrl(link) || emailUrl(typeof link === "string" && link.startsWith("mailto:") ? link.slice(7) : null))) errors.push("Invalid socialLinks");
    } else if (typeof value !== "string" || (URL_FIELDS.has(field) && value && !safeUrl(value)) || (field === "email" && !emailUrl(value))) {
      errors.push(`Invalid field: ${field}`);
    }
    if (modelName === "page" && field === "slug" && typeof value === "string" && !/^[a-z0-9-]+$/.test(value)) {
      errors.push("Invalid slug: must match [a-z0-9-]+");
    }
  }
  return { valid: errors.length === 0, errors };
}
