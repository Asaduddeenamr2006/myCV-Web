// Shared helpers for content block renderers.
// Block renderers create DOM with safe APIs only.

import { createElement, setText } from "../utils/dom.js";

// Creates a block container shell with an optional title.
export function blockShell(type, title) {
  const container = createElement("div", `block block--${type}`);
  if (title) {
    const heading = createElement("h3", "block__title");
    setText(heading, title);
    container.appendChild(heading);
  }
  return container;
}

// Creates a block shell with a safe empty-state message.
export function blockShellEmpty(type, title, message) {
  const container = blockShell(type, title);
  const note = createElement("p", "block__empty");
  setText(note, message);
  container.appendChild(note);
  return container;
}
