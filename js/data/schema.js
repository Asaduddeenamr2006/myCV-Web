// Data models and validation.
// Defines the schema for every content type managed by the system.
// Future Admin Dashboard uses these same models for create/update validation.

import { safeUrl, emailUrl } from "../utils/urls.js";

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

  note: {
    required: ["id", "title", "content", "excerpt", "date"],
    optional: ["tags", "published", "readTime"],
  },
};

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
  const arrays = new Set(["technologies", "tags"]);
  const booleans = new Set(["published", "featured", "current"]);
  const urls = new Set(["image", "photo", "website", "cvFile", "liveUrl", "repositoryUrl", "certificateUrl"]);
  for (const [field, value] of Object.entries(record)) {
    if (!allowed.has(field)) {
      errors.push(`Unknown field: ${field}`);
      continue;
    }
    if (value === null || value === undefined) {
      if (model.required.includes(field)) errors.push(`Invalid field: ${field}`);
      continue;
    }
    if (arrays.has(field)) {
      if (!Array.isArray(value) || !value.every(item => typeof item === "string")) errors.push(`Invalid list: ${field}`);
    } else if (booleans.has(field)) {
      if (typeof value !== "boolean") errors.push(`Invalid boolean: ${field}`);
    } else if (["level", "year", "yearsOfExperience", "order"].includes(field)) {
      if (typeof value !== "number" || !Number.isFinite(value) || (field === "level" && (value < 0 || value > 100))) errors.push(`Invalid number: ${field}`);
    } else if (field === "socialLinks") {
      if (typeof value !== "object" || Array.isArray(value) || !Object.values(value).every(link => safeUrl(link) || emailUrl(typeof link === "string" && link.startsWith("mailto:") ? link.slice(7) : null))) errors.push("Invalid socialLinks");
    } else if (typeof value !== "string" || (urls.has(field) && value && !safeUrl(value)) || (field === "email" && !emailUrl(value))) {
      errors.push(`Invalid field: ${field}`);
    }
  }
  return { valid: errors.length === 0, errors };
}

