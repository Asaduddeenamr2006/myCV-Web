import { createElement, createLink } from "../utils/dom.js";

let observer;

export function buildNavigation() {
  const nav = createElement("nav", "navbar");
  nav.setAttribute("aria-label", "Main navigation");
  const toggle = createElement("button", "navbar__toggle");
  toggle.type = "button";
  toggle.setAttribute("aria-label", "Toggle navigation");
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-controls", "main-menu");
  toggle.appendChild(createElement("span", "navbar__toggle-icon"));
  nav.appendChild(toggle);
  const menu = createElement("ul", "navbar__menu");
  menu.id = "main-menu";
  nav.appendChild(menu);
  return nav;
}

export function initNavigation() {
  const menu = document.getElementById("main-menu");
  if (!menu) return;
  const toggle = menu.parentElement.querySelector(".navbar__toggle");
  const close = () => {
    toggle.setAttribute("aria-expanded", "false");
    menu.classList.remove("navbar__menu--open");
  };
  toggle.addEventListener("click", () => {
    const expanded = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded", String(expanded));
    menu.classList.toggle("navbar__menu--open", expanded);
  });
  menu.addEventListener("click", event => {
    if (event.target.closest("a")) close();
  });
  menu.parentElement.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      close();
      toggle.focus();
    }
  });

  function refreshNavigation() {
    observer?.disconnect();
    close();
    const sections = [...document.querySelectorAll("section[data-section]")];
    menu.replaceChildren();
    const items = new Map();
    for (const section of sections) {
      const item = createElement("li", "navbar__item");
      const id = section.id;
      const label = id.charAt(0).toUpperCase() + id.slice(1);
      item.appendChild(createLink(`#${id}`, label, "navbar__link"));
      menu.appendChild(item);
      items.set(id, item);
    }
    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(entries => {
        const visible = entries.find(entry => entry.isIntersecting);
        if (!visible) return;
        for (const [id, item] of items) {
          const active = id === visible.target.id;
          item.classList.toggle("navbar__item--active", active);
          const link = item.firstElementChild;
          if (active) link.setAttribute("aria-current", "location");
          else link.removeAttribute("aria-current");
        }
      }, { rootMargin: "-40% 0px -55% 0px" });
      sections.forEach(section => observer.observe(section));
    }
  }
  document.addEventListener("portfolio:rendered", refreshNavigation);
  refreshNavigation();
}
