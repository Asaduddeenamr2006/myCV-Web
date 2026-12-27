// Service-level access patterns for the structured content collections.
// These functions give future features (for example a CV generator)
// structured access to canonical data without scraping rendered DOM.

import { DataService } from "./data-service.js";
import { safeUrl, emailUrl } from "../utils/urls.js";

// Retrieve all skills.
export async function getAllSkills() {
  return DataService.getSkills();
}

// Retrieve the skills of one category.
export async function getSkillsByCategory(category) {
  const skills = await DataService.getSkills();
  return skills.filter(skill => skill.category === category);
}

// Retrieve the distinct skill categories.
export async function getSkillCategories() {
  const skills = await DataService.getSkills();
  return [...new Set(skills.map(skill => skill.category))];
}

// Retrieve the contact information fields.
export async function getContactInformation() {
  const info = await DataService.getPersonalInfo();
  if (!info) return null;
  return { name: info.name, email: info.email, location: info.location, phone: info.phone, website: info.website };
}

// Retrieve all records of a content collection.
export async function getAllProjects() {
  return DataService.getProjects();
}

export async function getAllExperience() {
  return DataService.getExperience();
}

export async function getAllEducation() {
  return DataService.getEducation();
}

export async function getAllCourses() {
  return DataService.getCourses();
}

export async function getAllCertifications() {
  return DataService.getCertifications();
}

export async function getAllNotes() {
  return DataService.getNotes();
}

// Retrieve personal information.
export async function getPersonalInformation() {
  return DataService.getPersonalInfo();
}

// Retrieve the social links as a normalized list.
export async function getSocialLinks() {
  const info = await DataService.getPersonalInfo();
  if (!info || !info.socialLinks || typeof info.socialLinks !== "object") return [];
  const links = [];
  for (const [platform, url] of Object.entries(info.socialLinks)) {
    const safe = typeof url === "string" && (safeUrl(url) || (url.startsWith("mailto:") && emailUrl(url.slice(7))));
    if (safe) links.push({ platform, url });
  }
  return links;
}

// Export the selected records into a CV-oriented data structure.
// This is data access, not a CV generator.
export async function getCvData() {
  const [personalInfo, skills, projects, experience, education, courses, certifications, notes] = await Promise.all([
    DataService.getPersonalInfo(),
    DataService.getSkills(),
    DataService.getProjects(),
    DataService.getExperience(),
    DataService.getEducation(),
    DataService.getCourses(),
    DataService.getCertifications(),
    DataService.getNotes(),
  ]);
  return { personalInfo, skills, projects, experience, education, courses, certifications, notes };
}
