// Image Gallery block renderer.
// Contract: input { title?, images: [{ id?, url, alt?, caption? }] }.

import { createElement, setText, setImageSrc } from "../utils/dom.js";
import { blockShell } from "./block-utils.js";

export function renderImageGallery(input) {
  if (!input || !Array.isArray(input.images) || input.images.length === 0) {
    return blockShellEmpty("image-gallery", input && input.title, "No images available.");
  }
  const container = blockShell("image-gallery", input.title);
  const grid = createElement("div", "block-gallery");
  for (const image of input.images) {
    if (!image || typeof image !== "object" || typeof image.url !== "string") continue;
    const figure = createElement("figure", "block-gallery__figure");
    const img = createElement("img", "block-gallery__image");
    img.setAttribute("loading", "lazy");
    img.setAttribute("alt", typeof image.alt === "string" ? image.alt : "");
    setImageSrc(img, image.url, "assets/icons/default.png");
    figure.appendChild(img);
    if (typeof image.caption === "string" && image.caption) {
      const caption = createElement("figcaption", "block-gallery__caption");
      setText(caption, image.caption);
      figure.appendChild(caption);
    }
    grid.appendChild(figure);
  }
  if (grid.children.length === 0) {
    const note = createElement("p", "block__empty");
    setText(note, "No images available.");
    container.appendChild(note);
  } else {
    container.appendChild(grid);
  }
  return container;
}
