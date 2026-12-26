// Home page renderer.
// Orchestrates data fetching and section assembly based on
// APP_CONFIG.sections ordering and visibility.
// Handles loading, error, and empty states gracefully.

import { APP_CONFIG } from "../config/app-config.js";
import { DataService } from "../services/data-service.js";
import {
  renderHero,
  renderAbout,
  renderSkills,
  renderProjects,
  renderExperience,
  renderEducation,
  renderCourses,
  renderNotes,
  renderCvSection,
  renderContact,
} from "./sections.js";

// Build a single section from a config key + fetched data.
// Returns a DOM element or null.
function buildSection(key, data) {
  const { personalInfo, projects, skills, experience, education, courses, notes } = data;

  switch (key) {
    case "home":
      return renderHero({
        tagline: APP_CONFIG.tagline,
        subtitle: personalInfo.summary || personalInfo.bio,
        primaryCta: APP_CONFIG.sections.projects.visible ? { label: "View Projects", href: "#projects" } : null,
        secondaryCta: APP_CONFIG.sections.contact.visible ? { label: "Get in Touch", href: "#contact" } : null,
      });
    case "about":
      return renderAbout(personalInfo);
    case "skills":
      return renderSkills(skills);
    case "projects":
      return renderProjects(projects);
    case "experience":
      return renderExperience(experience);
    case "education":
      return renderEducation(education);
    case "courses":
      return renderCourses(courses);
    case "notes":
      return renderNotes(notes);
    case "cv": {
      const cvPath = APP_CONFIG.features.cvDownload ? personalInfo.cvFile : null;
      return renderCvSection(cvPath);
    }
    case "contact":
      return renderContact(personalInfo);
    default:
      return null;
  }
}

// Render the full home page into <main>.
let renderVersion = 0;
export async function renderHome() {
  const version = ++renderVersion;
  const main = document.querySelector("main");
  if (!main) return;

  // --- Loading state ---
  const loading = document.createElement("div");
  loading.className = "loading";
  loading.setAttribute("role", "status");
  const spinner = document.createElement("div");
  spinner.className = "loading__spinner";
  loading.appendChild(spinner);
  const loadingText = document.createElement("p");
  loadingText.textContent = "Loading content...";
  loading.appendChild(loadingText);
  main.replaceChildren(loading);

  try {
    await DataService.init();
    const [personalInfo, projects, skills, experience, education, courses, notes] = await Promise.all([
      DataService.getPersonalInfo(),
      DataService.getProjects({ publishedOnly: true }),
      DataService.getSkills({ publishedOnly: true }),
      DataService.getExperience({ publishedOnly: true }),
      DataService.getEducation({ publishedOnly: true }),
      DataService.getCourses({ publishedOnly: true }),
      DataService.getNotes({ publishedOnly: true }),
    ]);

    if (version !== renderVersion) return;
    if (!personalInfo) throw new Error("Missing personal information");
    // Respect visibility + order from the central config.
    const sectionKeys = Object.entries(APP_CONFIG.sections)
      .filter(([, cfg]) => cfg.visible)
      .sort((a, b) => a[1].order - b[1].order)
      .map(([key]) => key);

    const data = {
      personalInfo,
      projects: [...projects].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured))).slice(0, APP_CONFIG.limits.featuredProjects),
      skills: skills.slice(0, APP_CONFIG.limits.featuredSkills),
      experience,
      education,
      courses,
      notes: notes.slice(0, APP_CONFIG.limits.latestNotes),
    };
    const fragment = document.createDocumentFragment();
    for (const key of sectionKeys) {
      const sectionEl = buildSection(key, data);
      if (sectionEl) fragment.appendChild(sectionEl);
    }
    main.replaceChildren(fragment);
    document.dispatchEvent(new Event("portfolio:rendered"));
  } catch (error) {
    if (version !== renderVersion) return;
    // --- Error state ---
    console.error("Failed to render portfolio:", error);
    const errorEl = document.createElement("div");
    errorEl.className = "error";
    errorEl.setAttribute("role", "alert");
    const title = document.createElement("h3");
    title.className = "error__title";
    title.textContent = "Unable to load content";
    const message = document.createElement("p");
    message.textContent = "Please try again later.";
    errorEl.appendChild(title);
    errorEl.appendChild(message);
    const retry = document.createElement("button");
    retry.type = "button";
    retry.className = "btn btn--secondary";
    retry.textContent = "Retry";
    retry.addEventListener("click", renderHome);
    errorEl.appendChild(retry);
    main.replaceChildren(errorEl);
    document.dispatchEvent(new Event("portfolio:rendered"));
  }
}
