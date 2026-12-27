// Rich Text block renderer.
// Contract: input { title?, blocks: [{ type: "heading" | "paragraph", text }] }.

import { createElement, setText } from "../utils/dom.js";
import { blockShell, blockShellEmpty } from "./block-utils.js";

export function renderRichText(input) {
  if (!input || !Array.isArray(input.blocks) || input.blocks.length === 0) {
    return blockShellEmpty("rich-text", input && input.title, "No rich text content available.");
  }
  const container = blockShell("rich-text", input.title);
  for (const block of input.blocks) {
    if (!block || typeof block !== "object" || typeof block.text !== "string") continue;
    if (block.type === "heading") {
      const heading = createElement("h4", "block-rich-text__heading");
      setText(heading, block.text);
      container.appendChild(heading);
    } else if (block.type === "paragraph") {
      const paragraph = createElement("p", "block-rich-text__paragraph");
      setText(paragraph, block.text);
      container.appendChild(paragraph);
    }
  }
  return container;
}
