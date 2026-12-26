// Application configuration.
// Centralized settings so future Admin Dashboard updates can modify
// behavior without touching presentation layer code.
export const APP_CONFIG = {
  name: "Kilo Portfolio",
  tagline: "Dream. Learn. Build.",
  baseUrl: "",
  apiBaseUrl: "", // future Supabase endpoint
  dataProvider: "mock", // Only the mock provider is currently implemented.

  // Section visibility and ordering (future Admin Dashboard controls)
  sections: {
    home: { visible: true, order: 1 },
    about: { visible: true, order: 2 },
    skills: { visible: true, order: 3 },
    projects: { visible: true, order: 4 },
    experience: { visible: true, order: 5 },
    education: { visible: true, order: 6 },
    courses: { visible: true, order: 7 },
    notes: { visible: true, order: 8 },
    cv: { visible: true, order: 9 },
    contact: { visible: true, order: 10 },
  },

  // Display limits per section
  limits: {
    featuredProjects: 3,
    latestNotes: 3,
    featuredSkills: 6,
  },

  // Feature flags for future functionality
  features: {
    cvDownload: true,
    contactForm: false,
    darkMode: true,
    animations: true,
  },

  // Media paths
  media: {
    images: "assets/images",
    icons: "assets/icons",
    documents: "assets/documents",
  },
};
