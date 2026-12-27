// Timeline block renderer.
// Contract: input { title?, items: [{ id?, title, period?, description? }] }.

import { createElement, setText } from "../utils/dom.js";
import { blockShell, blockShellEmpty } from "./block-utils.js";

export function renderTimeline(input) {
  if (!input || !Array.isArray(input.items) || input.items.length === 0) {
    return blockShellEmpty("timeline", input && input.title, "No timeline entries available.");
  }
  const container = blockShell("timeline", input.title);
  const list = createElement("ol", "block-timeline__list");
  for (const item of input.items) {
    if (!item || typeof item !== "object") continue;
    const entry = createElement("li", "block-timeline__item");
    const title = createElement("h4", "block-timeline__title");
    setText(title, typeof item.title === "string" ? item.title : "");
    entry.appendChild(title);
    if (typeof item.period === "string" && item.period) {
      const period = createElement("p", "block-timeline__period");
      setText(period, item.period);
      entry.appendChild(period);
    }
    if (typeof item.description === "string" && item.description) {
      const desc = createElement("p", "block-timeline__description");
      setText(desc, item.description);
      entry.appendChild(desc);
    }
    list.appendChild(entry);
  }
  container.appendChild(list);
  return container;
}
