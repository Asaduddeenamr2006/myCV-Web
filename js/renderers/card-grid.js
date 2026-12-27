// Card Grid block renderer.
// Contract: input { title?, cards: [{ id?, title?, description?, image?, alt? }] }.

import { createElement, setText } from "../utils/dom.js";
import { createCard } from "../components/ui.js";
import { blockShell } from "./block-utils.js";

export function renderCardGrid(input) {
  if (!input || !Array.isArray(input.cards) || input.cards.length === 0) {
    return blockShellEmpty("card-grid", input && input.title, "No card grid content available.");
  }
  const container = blockShell("card-grid", input.title);
  const grid = createElement("div", "projects__grid");
  for (const card of input.cards) {
    if (!card || typeof card !== "object") continue;
    const cardEl = createCard({
      image: typeof card.image === "string" ? card.image : undefined,
      imageAlt: typeof card.alt === "string" ? card.alt : undefined,
      title: typeof card.title === "string" ? card.title : "",
      text: typeof card.description === "string" ? card.description : undefined,
    });
    grid.appendChild(cardEl);
  }
  container.appendChild(grid);
  return container;
}
