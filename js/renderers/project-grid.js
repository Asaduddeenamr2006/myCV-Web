// Project Grid block renderer.
// Contract: input { title?, projects: [{ id?, title?, description?, image?, technologies?: string[], liveUrl?, repositoryUrl? }] }.

import { createElement, setText, createLink } from "../utils/dom.js";
import { createCard, createBadge } from "../components/ui.js";
import { blockShell } from "./block-utils.js";

function buildProjectCard(project) {
  if (!project || typeof project !== "object") return null;
  const card = createCard({
    image: typeof project.image === "string" ? project.image : undefined,
    imageAlt: typeof project.title === "string" ? project.title : "",
    title: typeof project.title === "string" ? project.title : "",
    text: typeof project.description === "string" ? project.description : undefined,
  });
  const body = card.querySelector(".card__body");
  if (!body) return card;
  if (Array.isArray(project.technologies) && project.technologies.length > 0) {
    const badges = createElement("div", "card__badges");
    project.technologies.forEach(tech => badges.appendChild(createBadge(tech)));
    body.appendChild(badges);
  }
  const links = createElement("div", "card__links");
  if (typeof project.liveUrl === "string") links.appendChild(createLink(project.liveUrl, "Live", "link"));
  if (typeof project.repositoryUrl === "string") links.appendChild(createLink(project.repositoryUrl, "Code", "link"));
  if (links.children.length > 0) body.appendChild(links);
  return card;
}

export function renderProjectGrid(input) {
  const projects = input && Array.isArray(input.projects) ? input.projects : [];
  if (projects.length === 0) return blockShellEmpty("project-grid", input && input.title, "No projects available.");
  const container = blockShell("project-grid", input.title);
  const grid = createElement("div", "projects__grid");
  for (const project of projects) {
    const card = buildProjectCard(project);
    if (card) grid.appendChild(card);
  }
  container.appendChild(grid);
  return container;
}
