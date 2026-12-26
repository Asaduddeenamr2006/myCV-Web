// Section renderers.
// Each function takes section data (from the data layer) and a container
// element, then renders content using safe DOM methods only.

import { createElement, setText, setImageSrc, createLink } from "../utils/dom.js";
import { createCard, createBadge } from "../components/ui.js";

function showEmpty(section, label) {
  const message = createElement("p", "empty-state");
  setText(message, `No ${label} available yet.`);
  section.appendChild(message);
  return section;
}

// Hero
export function renderHero(data) {
  const hero = createElement("section", "hero section");
  hero.id = "home";
  hero.setAttribute("data-section", "home");

  const title = createElement("h1", "hero__title");
  setText(title, data.tagline);
  hero.appendChild(title);

  const subtitle = createElement("p", "hero__subtitle");
  setText(subtitle, data.subtitle);
  hero.appendChild(subtitle);

  const ctaContainer = createElement("div", "hero__actions");
  if (data.primaryCta) {
    const primary = createLink(data.primaryCta.href, data.primaryCta.label, "btn btn--primary");
    ctaContainer.appendChild(primary);
  }
  if (data.secondaryCta) {
    const secondary = createLink(data.secondaryCta.href, data.secondaryCta.label, "btn btn--secondary");
    ctaContainer.appendChild(secondary);
  }
  if (ctaContainer.children.length > 0) hero.appendChild(ctaContainer);
  return hero;
}

// About
export function renderAbout(data) {
  const section = createElement("section", "section about");
  section.id = "about";
  section.setAttribute("data-section", "about");

  const title = createElement("h2", "section__title");
  setText(title, "About Me");
  section.appendChild(title);

  if (data.name) {
    const heading = createElement("h3", "about__name");
    setText(heading, data.name);
    section.appendChild(heading);
  }
  if (data.bio) {
    const details = createElement("p", "about__details");
    setText(details, data.bio);
    section.appendChild(details);
  }
  if (data.summary) {
    const summary = createElement("p", "about__summary");
    setText(summary, data.summary);
    section.appendChild(summary);
  }
  return section;
}

// Skills grid
export function renderSkills(skills) {
  const section = createElement("section", "section skills");
  section.id = "skills";
  section.setAttribute("data-section", "skills");
  const title = createElement("h2", "section__title");
  setText(title, "Skills");
  section.appendChild(title);

  if (!skills || skills.length === 0) return showEmpty(section, "skills");

  const grid = createElement("div", "skills__grid");
  skills.forEach((skill) => {
    const skillEl = createElement("div", "skill");
    const name = createElement("span", "skill__name");
    setText(name, skill.name);
    skillEl.appendChild(name);
    const levelBar = createElement("div", "skill__level-bar");
    if (Number.isFinite(skill.level)) {
      const percent = Math.max(0, Math.min(100, skill.level));
      levelBar.setAttribute("role", "progressbar");
      levelBar.setAttribute("aria-label", `${skill.name} proficiency`);
      levelBar.setAttribute("aria-valuemin", "0");
      levelBar.setAttribute("aria-valuemax", "100");
      levelBar.setAttribute("aria-valuenow", String(percent));
      const level = createElement("div", "skill__level-fill");
      level.style.setProperty("--level", `${percent}%`);
      levelBar.appendChild(level);
    }
    skillEl.appendChild(levelBar);
    grid.appendChild(skillEl);
  });
  section.appendChild(grid);
  return section;
}

// Projects grid with cards
export function renderProjects(projects) {
  const section = createElement("section", "section projects");
  section.id = "projects";
  section.setAttribute("data-section", "projects");
  const title = createElement("h2", "section__title");
  setText(title, "Projects");
  section.appendChild(title);

  if (!projects || projects.length === 0) return showEmpty(section, "projects");

  const grid = createElement("div", "projects__grid");
  projects.forEach((project) => {
    const card = createCard({ image: project.image, imageAlt: project.title, title: project.title, text: project.description });
    // Tech badges
    if (project.technologies && project.technologies.length > 0) {
      const badges = createElement("div", "card__badges");
      project.technologies.forEach((tech) => badges.appendChild(createBadge(tech)));
      card.querySelector(".card__body").appendChild(badges);
    }
    // Links
    const links = createElement("div", "card__links");
    if (project.liveUrl) {
      const liveLink = createLink(project.liveUrl, "Live", "link");
      links.appendChild(liveLink);
    }
    if (project.repositoryUrl) {
      const repoLink = createLink(project.repositoryUrl, "Code", "link");
      links.appendChild(repoLink);
    }
    if (links.children.length > 0) card.querySelector(".card__body").appendChild(links);
    grid.appendChild(card);
  });
  section.appendChild(grid);
  return section;
}

// Experience timeline
export function renderExperience(experiences) {
  const section = createElement("section", "section experience");
  section.id = "experience";
  section.setAttribute("data-section", "experience");
  const title = createElement("h2", "section__title");
  setText(title, "Experience");
  section.appendChild(title);

  if (!experiences || experiences.length === 0) return showEmpty(section, "experience entries");

  const list = createElement("div", "experience__list");
  experiences.forEach((exp) => {
    const item = createElement("div", "experience__item");
    const period = createElement("span", "experience__period");
    setText(period, exp.startDate ? `${exp.startDate} — ${exp.endDate || "Present"}` : exp.startDate);
    item.appendChild(period);

    const role = createElement("h3", "experience__role");
    setText(role, exp.role || exp.company);
    item.appendChild(role);

    if (exp.company) {
      const company = createElement("p", "experience__company");
      setText(company, exp.company);
      item.appendChild(company);
    }
    if (exp.description) {
      const desc = createElement("p", "experience__description");
      setText(desc, exp.description);
      item.appendChild(desc);
    }
    list.appendChild(item);
  });
  section.appendChild(list);
  return section;
}

// Education list
export function renderEducation(educations) {
  const section = createElement("section", "section education");
  section.id = "education";
  section.setAttribute("data-section", "education");
  const title = createElement("h2", "section__title");
  setText(title, "Education");
  section.appendChild(title);

  if (!educations || educations.length === 0) return showEmpty(section, "education entries");

  const list = createElement("div", "education__list");
  educations.forEach((edu) => {
    const item = createElement("div", "education__item");
    const degree = createElement("h3", "education__degree");
    setText(degree, `${edu.degree || ""} ${edu.fieldOfStudy || ""}`.trim());
    item.appendChild(degree);
    if (edu.institution) {
      const inst = createElement("p", "education__institution");
      setText(inst, edu.institution);
      item.appendChild(inst);
    }
    if (edu.endDate) {
      const period = createElement("p", "education__period");
      setText(period, `${edu.startDate || ""} — ${edu.endDate}`);
      item.appendChild(period);
    }
    list.appendChild(item);
  });
  section.appendChild(list);
  return section;
}

// Courses list
export function renderCourses(courses) {
  const section = createElement("section", "section courses");
  section.id = "courses";
  section.setAttribute("data-section", "courses");
  const title = createElement("h2", "section__title");
  setText(title, "Courses");
  section.appendChild(title);

  if (!courses || courses.length === 0) return showEmpty(section, "courses");

  const list = createElement("div", "courses__list");
  courses.forEach((course) => {
    const item = createElement("div", "course__item");
    const name = createElement("h3", "course__name");
    setText(name, course.title);
    item.appendChild(name);
    if (course.provider || course.platform) {
      const provider = createElement("p", "course__provider");
      setText(provider, [course.provider, course.platform].filter(Boolean).join(" — "));
      item.appendChild(provider);
    }
    if (course.year) {
      const year = createElement("p", "course__year");
      setText(year, `Year: ${course.year}`);
      item.appendChild(year);
    }
    list.appendChild(item);
  });
  section.appendChild(list);
  return section;
}

// Notes list
export function renderNotes(notes) {
  const section = createElement("section", "section notes");
  section.id = "notes";
  section.setAttribute("data-section", "notes");
  const title = createElement("h2", "section__title");
  setText(title, "Latest Notes");
  section.appendChild(title);

  if (!notes || notes.length === 0) return showEmpty(section, "notes");

  const list = createElement("div", "notes__list");
  notes.forEach((note) => {
    const item = createElement("div", "note__item");
    const date = createElement("time", "note__date");
    setText(date, note.date || "");
    item.appendChild(date);

    const noteTitle = createElement("h3", "note__title");
    setText(noteTitle, note.title);
    item.appendChild(noteTitle);

    if (note.excerpt) {
      const excerpt = createElement("p", "note__excerpt");
      setText(excerpt, note.excerpt);
      item.appendChild(excerpt);
    }
    list.appendChild(item);
  });
  section.appendChild(list);
  return section;
}

// CV section
export function renderCvSection(cv) {
  const section = createElement("section", "section cv");
  section.id = "cv";
  section.setAttribute("data-section", "cv");
  const title = createElement("h2", "section__title");
  setText(title, "CV Download");
  section.appendChild(title);

  if (!cv) return showEmpty(section, "CV");

  const download = createLink(cv, "Download CV", "btn btn--primary");
  if (!download.hasAttribute("href")) return showEmpty(section, "CV");
  download.setAttribute("download", "");
  section.appendChild(download);
  return section;
}

// Contact section
export function renderContact(data) {
  const section = createElement("section", "section contact");
  section.id = "contact";
  section.setAttribute("data-section", "contact");
  const title = createElement("h2", "section__title");
  setText(title, "Contact Information");
  section.appendChild(title);

  if (!data) return section;

  const contact = createElement("div", "contact__details");
  if (data.name) {
    const name = createElement("p", "contact__name");
    setText(name, data.name);
    contact.appendChild(name);
  }
  if (data.email) {
    const email = createElement("p", "contact__email");
      const mailLink = createLink(data.email, data.email, undefined, { email: true });
    email.appendChild(mailLink);
    contact.appendChild(email);
  }
  if (data.location) {
    const location = createElement("p", "contact__location");
    setText(location, data.location);
    contact.appendChild(location);
  }
  if (data.phone) {
    const phone = createElement("p", "contact__phone");
    setText(phone, data.phone);
    contact.appendChild(phone);
  }
  if (data.website) {
    const website = createElement("p", "contact__website");
    const webLink = createLink(data.website, data.website);
    website.appendChild(webLink);
    contact.appendChild(website);
  }
  if (contact.children.length > 0) section.appendChild(contact);
  return section;
}
