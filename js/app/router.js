// Router for the dynamic multi-page website.
// Resolves routes to pages through the data service and renders a
// not-found state for unknown or unavailable pages. Module keeps all
// window access inside functions so it can also be imported in Node tests.

import { DataService } from "../services/data-service.js";
import { createElement, setText, createLink } from "../utils/dom.js";

// Resolves the current location into a route descriptor.
// "#/slug" addresses a page by slug; plain "#fragment" values stay
// within the current page (section anchors).
export function resolveRoute() {
  if (typeof window === "undefined") return { kind: "home", slug: null };
  const hash = window.location.hash;
  if (!hash || hash === "#" || !hash.startsWith("#/")) return { kind: "home", slug: null };
  const slug = decodeURIComponent(hash.slice(2).replace(/^\//, "")).trim();
  if (!slug) return { kind: "home", slug: null };
  return { kind: "page", slug };
}

// Resolves a route descriptor to a published page record (or null).
export async function resolvePage(route) {
  if (!route || route.kind === "home") {
    return DataService.getPageBySlug("home");
  }
  const page = await DataService.getPageBySlug(route.slug);
  if (!page || page.published === false || page.enabled === false) return null;
  return page;
}

// Renders the not-found state into a container element.
export function renderNotFound(container) {
  const section = createElement("section", "section section--not-found");
  section.id = "not-found";
  section.setAttribute("data-section", "not-found");
  const title = createElement("h2", "section__title");
  setText(title, "Page not found");
  section.appendChild(title);
  const message = createElement("p", "empty-state");
  setText(message, "The requested page could not be found.");
  section.appendChild(message);
  const link = createLink("#/", "Go to home", "btn btn--primary");
  section.appendChild(link);
  if (container && typeof container.replaceChildren === "function") {
    container.replaceChildren(section);
  }
  return section;
}
