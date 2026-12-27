// List block renderer.
// Contract: input { title?, items: [{ id?, label, detail? }] }.

import { createElement, setText } from "../utils/dom.js";
import { blockShell, blockShellEmpty } from "./block-utils.js";

export function renderList(input) {
  if (!input || !Array.isArray(input.items) || input.items.length === 0) {
    return blockShellEmpty("list", input && input.title, "No list items available.");
  }
  const container = blockShell("list", input.title);
  const list = createElement("ul", "block-list");
  for (const item of input.items) {
    if (!item || typeof item !== "object") continue;
    const entry = createElement("li", "block-list__item");
    const label = createElement("strong", "block-list__label");
    setText(label, typeof item.label === "string" ? item.label : "");
    entry.appendChild(label);
    if (typeof item.detail === "string" && item.detail) {
      const detail = createElement("span", "block-list__detail");
      setText(detail, item.detail);
      entry.appendChild(document.createTextNode(" "));
      entry.appendChild(detail);
    }
    list.appendChild(entry);
  }
  container.appendChild(list);
  return container;
}
