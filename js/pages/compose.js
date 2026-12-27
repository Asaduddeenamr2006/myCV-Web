// Page composition engine.
// Composes a page into DOM by resolving its sections through the data
// service, ordering them, respecting visibility/publication, resolving
// content references and delegating rendering to the renderer registry.
// Per-section errors are isolated so one bad section never breaks a page.

import { DataService } from "../services/data-service.js";
import { resolveRenderer } from "../renderers/registry.js";
import { createElement, setText } from "../utils/dom.js";
import { resolveAppearance, resolvePageAppearance } from "../theme/resolve.js";
import { applyAppearance } from "../theme/css-variables.js";

// Data-service accessors for resolving section content references.
const COLLECTION_ACCESSORS = {
  personalInfo: DataService.getPersonalInfoById.bind(DataService),
  projects: DataService.getProjectById.bind(DataService),
  skills: DataService.getSkillById.bind(DataService),
  skillGroups: DataService.getSkillGroupById.bind(DataService),
  experience: DataService.getExperienceById.bind(DataService),
  education: DataService.getEducationById.bind(DataService),
  courses: DataService.getCourseById.bind(DataService),
  certifications: DataService.getCertificationById.bind(DataService),
  notes: DataService.getNoteById.bind(DataService),
  contentBlocks: DataService.getContentBlockById.bind(DataService),
};

// Resolves a section's contentRefs into records per collection.
// Missing or unpublished references are skipped safely. References are
// resolved in parallel to keep page composition responsive.
async function resolveSectionRefs(refs) {
  const records = new Map();
  const missing = [];
  const validRefs = [];
  for (const ref of (refs || [])) {
    if (!ref || typeof ref !== "object" || typeof ref.collection !== "string" || typeof ref.id !== "string") {
      missing.push(ref);
      continue;
    }
    const accessor = COLLECTION_ACCESSORS[ref.collection];
    if (!accessor) {
      missing.push(ref);
      continue;
    }
    validRefs.push([ref, accessor]);
  }
  const resolved = await Promise.all(
    validRefs.map(async ([ref, accessor]) => {
      try {
        return [ref, await accessor(ref.id)];
      } catch {
        return [ref, null];
      }
    })
  );
  for (const [ref, record] of resolved) {
    if (record && record.published !== false) {
      if (!records.has(ref.collection)) records.set(ref.collection, []);
      records.get(ref.collection).push(record);
    } else {
      missing.push(ref);
    }
  }
  return { records, missing };
}

// Builds the renderer input for a section from its inline content and
// resolved references. Every section type maps to its renderer input shape.
function inputFromType(type, section, records) {
  switch (type) {
    case "hero": return { ...(section.content ?? {}) };
    case "about": return records.get("personalInfo")?.[0] ?? null;
    case "skills": return records.get("skills") ?? [];
    case "projects": return records.get("projects") ?? [];
    case "experience": return records.get("experience") ?? [];
    case "education": return records.get("education") ?? [];
    case "courses": return records.get("courses") ?? [];
    case "notes": return records.get("notes") ?? [];
    case "cv": {
      const info = records.get("personalInfo")?.[0] ?? null;
      return { cv: info ? info.cvFile : null };
    }
    case "contact": return records.get("personalInfo")?.[0] ?? null;
    default: return null;
  }
}

function unknownSectionElement(section) {
  const el = createElement("section", "section section--unknown");
  el.id = section.id;
  el.setAttribute("data-section", section.id);
  const note = createElement("p", "empty-state");
  setText(note, `Unknown section type: ${typeof section.type === "string" ? section.type : "none"}`);
  el.appendChild(note);
  return el;
}

function errorSectionElement(section, error) {
  const el = createElement("section", "section section--error");
  el.id = section.id;
  el.setAttribute("data-section", section.id);
  const note = createElement("p", "error");
  setText(note, "Failed to load section: " + (error && error.message ? String(error.message) : "unknown error"));
  el.appendChild(note);
  return el;
}

// Composes a single section into a DOM element. Returns null for hidden
// sections; never throws.
export async function composeSection(section, pageAppearance) {
  if (!section || section.published === false || section.enabled === false) return null;

  const renderer = resolveRenderer(section.type);
  if (!renderer) return unknownSectionElement(section);

  let input = null;
  let refsResult = { records: new Map(), missing: [] };
  try {
    refsResult = await resolveSectionRefs(section.contentRefs);
  } catch (error) {
    return errorSectionElement(section, error);
  }
  try {
    input = inputFromType(section.type, section, refsResult.records);
  } catch (error) {
    return errorSectionElement(section, error);
  }

  let rendered;
  try {
    rendered = renderer.render(input);
  } catch (error) {
    return errorSectionElement(section, error);
  }

  if (!rendered || typeof rendered.appendChild !== "function") return null;

  // Content block references render through their own registered type
  // renderer so the section can mix typed blocks with section payloads.
  const blocks = refsResult.records.get("contentBlocks") || [];
  for (const block of blocks) {
    try {
      const blockRenderer = resolveRenderer(block.type);
      if (!blockRenderer) continue;
      const blockEl = blockRenderer.render({ ...block.payload, title: block.title });
      if (blockEl && typeof blockEl.appendChild === "function") rendered.appendChild(blockEl);
    } catch {
      // Isolated failure: skip this block, keep rendering the rest.
    }
  }

  // Theme resolution stays outside individual renderers. Invalid overrides
  // inherit the validated page appearance.
  const inherited = pageAppearance
    ? resolveAppearance({ theme: { id: "page", name: "Page", description: "Resolved page", appearance: pageAppearance } })
    : resolveAppearance();
  const scoped = resolveAppearance({
    theme: { id: "page", name: "Page", description: "Resolved page", appearance: inherited.value },
    section: section.designOverrides ?? {},
  });
  if (scoped.valid) applyAppearance(rendered, scoped.value);
  else if (inherited.valid) applyAppearance(rendered, inherited.value);
  return rendered;
}

// Composes a whole page into a DocumentFragment ordered by section order.
// Returns null when the page does not exist or is not publicly addressable.
export async function composePage(pageId, { container } = {}) {
  const page = await DataService.getPageById(pageId);
  if (!page || page.published === false || page.enabled === false) return null;

  const [sections, themes] = await Promise.all([
    DataService.getSections({ pageId: page.id }),
    DataService.getThemes().catch(() => []),
  ]);
  const resolved = resolvePageAppearance(page, themes);
  const appearance = resolved.valid ? resolved.value : resolveAppearance().value;
  if (container) applyAppearance(container, appearance);
  const visible = sections.filter(section => section.enabled !== false && section.published !== false);
  visible.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const fragment = document.createDocumentFragment();
  for (const section of visible) {
    const sectionEl = await composeSection(section, appearance);
    if (sectionEl) fragment.appendChild(sectionEl);
  }
  return fragment;
}
