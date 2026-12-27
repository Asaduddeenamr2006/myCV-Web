// Renderer registry.
// Maps supported content or section type keys to renderer definitions.
// Section types reuse the Foundation section renderers; the remaining types
// are implemented as reusable content block renderers. Unknown types resolve
// to null so callers can render a safe fallback.

import { renderHero, renderAbout, renderSkills, renderProjects, renderExperience, renderEducation, renderCourses, renderNotes, renderCvSection, renderContact } from "../pages/sections.js";
import { renderRichText } from "./rich-text.js";
import { renderCardGrid } from "./card-grid.js";
import { renderSkillGroups } from "./skill-groups.js";
import { renderProjectGrid } from "./project-grid.js";
import { renderImageGallery } from "./image-gallery.js";
import { renderVideoEmbed } from "./video-embed.js";
import { renderList } from "./list.js";
import { renderTimeline } from "./timeline.js";
import { renderSplitLayout } from "./split-layout.js";

const registry = new Map();

// Registers a renderer definition. Duplicate type keys are rejected.
export function registerRenderer(type, renderer) {
  if (typeof type !== "string" || type.length === 0) throw new TypeError("Renderer type must be a non-empty string");
  if (registry.has(type)) throw new Error(`Duplicate renderer type: ${type}`);
  if (!renderer || typeof renderer.render !== "function") throw new TypeError(`Renderer for ${type} must provide a render function`);
  registry.set(type, renderer);
}

export function hasRenderer(type) {
  return registry.has(type);
}

export function resolveRenderer(type) {
  return registry.get(type) ?? null;
}

export function listRendererTypes() {
  return [...registry.keys()].sort();
}

// Section renderers (input shapes are produced by the composition engine).
registerRenderer("hero", { render: input => renderHero(input) });
registerRenderer("about", { render: input => renderAbout(input) });
registerRenderer("skills", { render: input => renderSkills(input) });
registerRenderer("projects", { render: input => renderProjects(input) });
registerRenderer("experience", { render: input => renderExperience(input) });
registerRenderer("education", { render: input => renderEducation(input) });
registerRenderer("courses", { render: input => renderCourses(input) });
registerRenderer("notes", { render: input => renderNotes(input) });
registerRenderer("cv", { render: input => renderCvSection(input) });
// Contact is shared: the section receives the personal info record, a
// content block receives the same contact fields.
registerRenderer("contact", { render: input => renderContact(input) });

// Content block renderers.
registerRenderer("rich-text", { render: input => renderRichText(input) });
registerRenderer("card-grid", { render: input => renderCardGrid(input) });
registerRenderer("skill-groups", { render: input => renderSkillGroups(input) });
registerRenderer("project-grid", { render: input => renderProjectGrid(input) });
registerRenderer("image-gallery", { render: input => renderImageGallery(input) });
registerRenderer("video-embed", { render: input => renderVideoEmbed(input) });
registerRenderer("list", { render: input => renderList(input) });
registerRenderer("timeline", { render: input => renderTimeline(input) });
registerRenderer("split-layout", { render: input => renderSplitLayout(input) });
