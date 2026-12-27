// Split Layout block renderer.
// Contract: input { title?, left?, right? } where each side is an object
// with optional title and text.

import { createElement, setText } from "../utils/dom.js";
import { blockShell } from "./block-utils.js";

function renderSide(side) {
  if (!side || typeof side !== "object") return null;
  const title = createElement("h4", "split__side-title");
  setText(title, typeof side.title === "string" ? side.title : "");
  const text = createElement("p", "split__side-text");
  setText(text, typeof side.text === "string" ? side.text : "");
  return { title, text };
}

export function renderSplitLayout(input) {
  if (!input || typeof input !== "object") return blockShellEmpty("split-layout", null, "No split layout content available.");
  const container = blockShell("split-layout", input.title);
  const sides = [renderSide(input.left), renderSide(input.right)].filter(Boolean);
  if (sides.length === 0) {
    const note = createElement("p", "block__empty");
    setText(note, "No split layout content available.");
    container.appendChild(note);
    return container;
  }
  const wrapper = createElement("div", "split");
  for (const side of sides) {
    const column = createElement("div", "split__column");
    if (side.title) column.appendChild(side.title);
    column.appendChild(side.text);
    wrapper.appendChild(column);
  }
  container.appendChild(wrapper);
  return container;
}
