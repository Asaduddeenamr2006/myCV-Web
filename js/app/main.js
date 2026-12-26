import { buildNavigation, initNavigation } from "../components/navigation.js";
import { renderHome } from "../pages/home.js";

document.addEventListener("DOMContentLoaded", async () => {
  document.querySelector("header")?.appendChild(buildNavigation());
  initNavigation();
  window.refreshPortfolioContent = renderHome;
  await renderHome();
});
