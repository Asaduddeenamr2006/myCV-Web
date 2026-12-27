// Shared collection names and sorting defaults for the service contract.
// [model, collection, plural, sortField] for each managed type.
export const CONTENT_TYPES = {
  Project: ["project", "projects", "Projects", "createdAt"],
  Skill: ["skill", "skills", "Skills", "name"],
  Experience: ["experience", "experience", "Experience", "startDate"],
  Education: ["education", "education", "Education", "startDate"],
  Course: ["course", "courses", "Courses", "year"],
  Certification: ["certification", "certifications", "Certifications", "year"],
  Note: ["note", "notes", "Notes", "date"],
  SkillGroup: ["skillGroup", "skillGroups", "SkillGroups", "order"],
  ContentBlock: ["contentBlock", "contentBlocks", "ContentBlocks", "order"],
  MediaAsset: ["mediaAsset", "mediaAssets", "MediaAssets", "order"],
  Section: ["section", "sections", "Sections", "order"],
  Page: ["page", "pages", "Pages", "order"],
  Theme: ["theme", "themes", "Themes", "name"],
};

// Collections that a section's contentRefs may reference at render time.
export const REFERENCE_COLLECTIONS = new Set([
  "personalInfo",
  "projects",
  "skills",
  "skillGroups",
  "experience",
  "education",
  "courses",
  "certifications",
  "notes",
  "contentBlocks",
]);
