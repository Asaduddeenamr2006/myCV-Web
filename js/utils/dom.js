import { safeUrl, emailUrl } from "./urls.js";

// DOM utilities.
// All untrusted content is rendered with textContent (never innerHTML).

export function createElement(tagName, className) {
  const el = document.createElement(tagName);
  if (className) el.className = className;
  return el;
}

// Set element text content safely (textContent is safe against XSS).
export function setText(el, text) {
  el.textContent = text === undefined || text === null ? "" : String(text);
}

// Invalid destinations remain plain text.
export function createLink(href, label, className, { email = false } = {}) {
  const a = createElement("a", className);
  const destination = email ? emailUrl(href) : safeUrl(href);
  if (destination) a.href = destination;
  if (label !== undefined && label !== null) {
    a.setAttribute("aria-label", String(label));
  }
  a.appendChild(document.createTextNode(label === undefined || label === null ? "" : String(label)));
  return a;
}

// Set an img src; on error, swap in a fallback placeholder.
export function setImageSrc(img, src, fallbackSrc) {
  const fallback = safeUrl(fallbackSrc);
  const source = safeUrl(src);
  img.onerror = () => {
    img.onerror = null;
    if (fallback && source && source !== fallback) img.src = fallback;
    else img.removeAttribute("src");
  };
  if (source || fallback) img.src = source || fallback;
  else img.removeAttribute("src");
}
