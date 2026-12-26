import { buildNavigation, initNavigation } from "../components/navigation.js";

// Reuse the site navigation for the static component preview.
document.querySelector(".site-header").appendChild(buildNavigation());
initNavigation();
