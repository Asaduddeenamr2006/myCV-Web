// Reusable UI component factories.
// Components render data into the DOM using safe methods (textContent,
// appendChild). They contain no portfolio content themselves.

import { createElement, setText, setImageSrc } from "../utils/dom.js";
import { APP_CONFIG } from "../config/app-config.js";

// Creates a card wrapper with optional media, title, and text content.
// All children are created with safe DOM methods.
export function createCard({ image, imageAlt, title, text, footer }) {
  const card = createElement("div", "card");

  if (image) {
    const img = createElement("img", "card__image");
    img.setAttribute("alt", imageAlt || "");
    setImageSrc(img, image, `${APP_CONFIG.media.icons}/default.png`);
    card.appendChild(img);
  }

  const body = createElement("div", "card__body");
  const titleEl = createElement("h3", "card__title");
  setText(titleEl, title);
  body.appendChild(titleEl);
  if (text) {
    const textEl = createElement("p", "card__text");
    setText(textEl, text);
    body.appendChild(textEl);
  }
  if (footer) body.appendChild(footer);
  card.appendChild(body);
  return card;
}

// Badge for skill chips, project technologies, etc.
export function createBadge(text) {
  const span = createElement("span", "badge");
  setText(span, text);
  return span;
}

