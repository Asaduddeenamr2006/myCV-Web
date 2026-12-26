// Centralized mock data for all content types.
// LIMITATION: This is a client-side mock provider. Data changes are not
// persisted across page reloads. A future Supabase integration will replace
// this provider via the same data service interface.

export const MOCK_DATA = {
  personalInfo: {
    id: "personal-1",
    name: "Kilo",
    title: "Software Engineer & Portfolio Owner",
    bio: "Building elegant digital experiences with a focus on maintainable architecture.",
    summary:
      "Highly skilled software engineer with extensive knowledge in many programming languages, frameworks, design patterns, and best practices. I specialize in building modern, professional, responsive portfolio systems that separate content, presentation, and application logic.",
    email: "hello@example.com",
    location: "Remote",
    phone: "+1 (555) 000-0000",
    website: "https://example.com",
    photo: "assets/images/profile.jpg",
    cvFile: "assets/documents/cv.pdf",
    socialLinks: {
      github: "https://github.com/example",
      linkedin: "https://linkedin.com/in/example",
      twitter: "https://twitter.com/example",
      email: "mailto:hello@example.com",
    },
  },

  projects: [
    {
      id: "proj-1",
      title: "E-Commerce Platform",
      description:
        "A full-featured e-commerce solution with product catalog, shopping cart, and secure checkout built with modern web technologies.",
      image: "assets/images/project-1.jpg",
      technologies: ["JavaScript", "HTML5", "CSS3", "Node.js"],
      liveUrl: "https://example.com/ecommerce",
      repositoryUrl: "https://github.com/example/ecommerce",
      featured: true,
      published: true,
      createdAt: "2024-01-15",
      updatedAt: "2024-02-20",
    },
    {
      id: "proj-2",
      title: "Task Management Dashboard",
      description:
        "Collaborative task management application with real-time updates, team workspaces, and progress tracking.",
      image: "assets/images/project-2.jpg",
      technologies: ["React", "TypeScript", "Firebase", "Tailwind"],
      liveUrl: "https://example.com/tasks",
      repositoryUrl: "https://github.com/example/tasks",
      featured: true,
      published: true,
      createdAt: "2024-03-10",
      updatedAt: "2024-04-05",
    },
    {
      id: "proj-3",
      title: "Weather Analytics App",
      description:
        "Weather visualization dashboard with historical data, forecasts, and interactive charts.",
      image: "assets/images/project-3.jpg",
      technologies: ["Python", "D3.js", "Flask", "PostgreSQL"],
      liveUrl: "https://example.com/weather",
      repositoryUrl: "https://github.com/example/weather",
      featured: false,
      published: true,
      createdAt: "2024-05-01",
      updatedAt: "2024-05-15",
    },
    {
      id: "proj-4",
      title: "Personal Finance Tracker",
      description:
        "Expense tracking and budgeting tool with category analytics and monthly reports.",
      image: "assets/images/project-4.jpg",
      technologies: ["Vue.js", "Pinia", "IndexedDB", "Chart.js"],
      liveUrl: "https://example.com/finance",
      repositoryUrl: "https://github.com/example/finance",
      featured: false,
      published: true,
      createdAt: "2024-06-10",
      updatedAt: "2024-06-25",
    },
  ],

  skills: [
    { id: "skill-1", name: "JavaScript", category: "Languages", level: 90, icon: "js", published: true },
    { id: "skill-2", name: "HTML5", category: "Markup", level: 95, icon: "html", published: true },
    { id: "skill-3", name: "CSS3", category: "Styling", level: 90, icon: "css", published: true },
    { id: "skill-4", name: "Python", category: "Languages", level: 80, icon: "python", published: true },
    { id: "skill-5", name: "Node.js", category: "Backend", level: 75, icon: "node", published: true },
    { id: "skill-6", name: "Git", category: "Tools", level: 85, icon: "git", published: true },
    { id: "skill-7", name: "SQL", category: "Databases", level: 70, icon: "sql", published: true },
    { id: "skill-8", name: "REST APIs", category: "Integration", level: 80, icon: "api", published: true },
  ],

  experience: [
    {
      id: "exp-1",
      company: "Tech Solutions Inc.",
      role: "Senior Software Engineer",
      startDate: "2022-01",
      endDate: "Present",
      current: true,
      location: "Remote",
      description: "Leading frontend architecture and mentoring junior developers.",
      technologies: ["JavaScript", "TypeScript", "React"],
      published: true,
    },
    {
      id: "exp-2",
      company: "Web Agency Ltd.",
      role: "Frontend Developer",
      startDate: "2019-06",
      endDate: "2021-12",
      current: false,
      location: "New York, NY",
      description: "Built responsive websites and web applications for diverse clients.",
      technologies: ["HTML5", "CSS3", "JavaScript"],
      published: true,
    },
  ],

  education: [
    {
      id: "edu-1",
      institution: "State University",
      degree: "Bachelor of Science",
      fieldOfStudy: "Computer Science",
      startDate: "2015-09",
      endDate: "2019-05",
      location: "City, State",
      grade: "3.8/4.0",
      description: "Focus on software engineering and algorithms.",
      published: true,
    },
    {
      id: "edu-2",
      institution: "Tech Institute",
      degree: "Certificate",
      fieldOfStudy: "Full Stack Web Development",
      startDate: "2020-01",
      endDate: "2020-12",
      location: "Online",
      description: "Intensive full-stack development program.",
      published: true,
    },
  ],

  courses: [
    {
      id: "course-1",
      title: "Advanced JavaScript Patterns",
      provider: "John Doe",
      platform: "Frontend Masters",
      year: 2023,
      description: "Deep dive into design patterns and advanced ES6+ features.",
      certificateUrl: "#",
      published: true,
    },
    {
      id: "course-2",
      title: "CSS Architecture & Design Systems",
      provider: "Jane Smith",
      platform: "Egghead",
      year: 2022,
      description: "Scalable CSS methodologies and design token systems.",
      certificateUrl: "#",
      published: true,
    },
  ],

  notes: [
    {
      id: "note-1",
      title: "The Importance of Separation of Concerns",
      excerpt:
        "Why separating content, presentation, and logic leads to maintainable applications.",
      content:
        "Separation of concerns is a design principle for separating a computer program into distinct sections...",
      date: "2024-07-01",
      tags: ["architecture", "best-practices"],
      published: true,
      readTime: "5 min read",
    },
    {
      id: "note-2",
      title: "Building Modular Frontend Systems",
      excerpt:
        "Strategies for creating reusable components that scale across projects.",
      content:
        "Modular frontend systems allow teams to ship features faster with fewer regressions...",
      date: "2024-06-15",
      tags: ["components", "modularity"],
      published: true,
      readTime: "7 min read",
    },
    {
      id: "note-3",
      title: "Dark Mode Design Considerations",
      excerpt:
        "Accessibility and contrast guidelines for elegant dark interfaces.",
      content:
        "Designing for dark mode requires careful attention to contrast ratios and color harmony...",
      date: "2024-05-20",
      tags: ["design", "accessibility"],
      published: true,
      readTime: "4 min read",
    },
  ],
};
