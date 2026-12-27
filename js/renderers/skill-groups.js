// Skill Groups block renderer.
// Contract: input { title?, groups: [{ id?, title?, description?, skills: [{ id, name, level }] }] }.

import { createElement, setText } from "../utils/dom.js";
import { blockShell } from "./block-utils.js";

function renderSkillCard({ name, level }) {
  const item = createElement("div", "skill");
  const nameEl = createElement("span", "skill__name");
  setText(nameEl, typeof name === "string" ? name : "");
  item.appendChild(nameEl);
  if (Number.isFinite(level)) {
    const levelBar = createElement("div", "skill__level-bar");
    levelBar.setAttribute("role", "progressbar");
    levelBar.setAttribute("aria-label", `${name || ""} proficiency`);
    levelBar.setAttribute("aria-valuemin", "0");
    levelBar.setAttribute("aria-valuemax", "100");
    levelBar.setAttribute("aria-valuenow", String(Math.max(0, Math.min(100, level))));
    const fill = createElement("div", "skill__level-fill");
    const percent = Math.max(0, Math.min(100, level));
    fill.style.setProperty("--level", `${percent}%`);
    levelBar.appendChild(fill);
    item.appendChild(levelBar);
  }
  return item;
}

export function renderSkillGroups(input) {
  if (!input || !Array.isArray(input.groups) || input.groups.length === 0) {
    return blockShellEmpty("skill-groups", input && input.title, "No skill groups available.");
  }
  const container = blockShell("skill-groups", input.title);
  for (const group of input.groups) {
    if (!group || typeof group !== "object") continue;
    const groupEl = createElement("div", "skill-group");
    if (typeof group.title === "string") {
      const h3 = createElement("h3", "skill-group__title");
      setText(h3, group.title);
      groupEl.appendChild(h3);
    }
    if (typeof group.description === "string") {
      const p = createElement("p", "skill-group__description");
      setText(p, group.description);
      groupEl.appendChild(p);
    }
    if (Array.isArray(group.skills)) {
      const skillsList = createElement("div", "skill-group__skills");
      for (const skill of group.skills) {
        if (!skill || typeof skill !== "object") continue;
        const card = renderSkillCard({ name: typeof skill.name === "string" ? skill.name : "", level: typeof skill.level === "number" ? skill.level : undefined });
        skillsList.appendChild(card);
      }
      groupEl.appendChild(skillsList);
    }
    container.appendChild(groupEl);
  }
  return container;
}
