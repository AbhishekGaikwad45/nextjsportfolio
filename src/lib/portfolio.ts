import type { PortfolioData, ProjectItem } from "@/types/portfolio";

/**
 * Verified project metadata extracted strictly from existing project files
 * (data/portfolioData.json and resumes inside static/).
 * Projects without documented techStack/role in the repo omit those fields
 * rather than guessing.
 */
const VERIFIED_PROJECT_META: Record<
  string,
  Pick<ProjectItem, "role" | "techStack" | "githubLink" | "liveLink">
> = {
  "proj-3": {
    role: "Full Stack Developer",
    techStack: ["React", "Node.js", "Express.js", "MongoDB", "JWT"],
    githubLink: "https://github.com/AbhishekGaikwad45/Music-",
  },
  "proj-5": {
    role: "Full Stack Developer",
    techStack: ["MongoDB", "Express.js", "React.js", "Node.js", "JWT"],
    githubLink:
      "https://github.com/AbhishekGaikwad45/Attendence-Manegement-System",
  },
  "proj-6": {
    role: "Full Stack Developer",
    techStack: ["React", "Spring Boot", "Spring Data JPA", "REST APIs", "SQL"],
    githubLink:
      "https://github.com/AbhishekGaikwad45/Instutute_Manegment_sys",
  },
};

export function isGithubUrl(url?: string): boolean {
  if (!url) return false;
  return url.toLowerCase().includes("github.com");
}

export function normalizeAssetPath(path?: string, fallback = ""): string {
  if (!path) return fallback;
  if (
    path.startsWith("http://") ||
    path.startsWith("https://") ||
    path.startsWith("/static/")
  ) {
    return path;
  }
  return `/static/${path.replace(/^\/+/, "")}`;
}

export function normalizeProject(project: ProjectItem): ProjectItem {
  const verified = VERIFIED_PROJECT_META[project.id] || {};
  const rawLive = project.liveLink?.trim() || "";
  const isGit = isGithubUrl(rawLive);

  return {
    ...project,
    role: project.role?.trim() || verified.role,
    techStack:
      project.techStack && project.techStack.length > 0
        ? project.techStack
        : verified.techStack,
    liveLink: !isGit && rawLive ? rawLive : verified.liveLink,
    githubLink:
      project.githubLink?.trim() || (isGit ? rawLive : verified.githubLink),
    resolvedScreenshots: (project.resolvedScreenshots || []).map((s) =>
      normalizeAssetPath(s)
    ),
  };
}

const PORTBIRD_DHARMATAR_PROJECT: ProjectItem = {
  id: "proj-7",
  title: "PortBird (JSW Dharmatar) – Port Operations System",
  role: "JSW Dharmatar • Python Developer",
  description:
    "PortBird for JSW Dharmatar Port streamlines and monitors port activities—managing mother vessel movements, MBC and barge timings, two-hour discharge reports, tug utilization, cargo matrices, and navigation/berth coordination between port operations teams.",
  techStack: ["Python", "Flask", "PostgreSQL"],
  resolvedScreenshots: Array.from(
    { length: 8 },
    (_, i) => `/static/images/${i + 1}.png`
  ),
};

const PORTBIRD_JNPT_PROJECT: ProjectItem = {
  id: "proj-9",
  title: "PortBird (JSW JNPT) – Liquid Terminal Operations",
  role: "JSW JNPT • Python Developer",
  description:
    "PortBird for JSW JNPT Liquid Terminal monitors liquid cargo operations, live jetty occupancy, daily performance reports (DPR), vessel call reports, berth plans, and throughput analytics to coordinate terminal operations teams.",
  techStack: ["Python", "Flask", "PostgreSQL"],
  resolvedScreenshots: Array.from(
    { length: 4 },
    (_, i) => `/static/images/${i + 9}.png`
  ),
};

const PPE_MANAGEMENT_PROJECT: ProjectItem = {
  id: "proj-8",
  title: "PPE Management System",
  role: "JSW Infrastructure • Python Developer",
  description:
    "The PPE Management System is a web-based application used at JSW to manage Personal Protective Equipment (PPE) inventory and distribution. It helps track stock availability, manage employee PPE issuance, monitor expiry dates, and maintain department-wise stock records. The system improves inventory control, workplace safety, and operational efficiency.",
  techStack: ["Python", "Flask", "PostgreSQL", "HTML", "CSS", "JavaScript"],
  resolvedScreenshots: Array.from(
    { length: 5 },
    (_, i) => `/static/images/${i + 13}.png`
  ),
};

const EXTRA_FEATURED_PROJECTS: ProjectItem[] = [
  PORTBIRD_DHARMATAR_PROJECT,
  PORTBIRD_JNPT_PROJECT,
  PPE_MANAGEMENT_PROJECT,
];

export function normalizePortfolioData(data: PortfolioData): PortfolioData {
  const normalizedProjects = (data.projects || [])
    .filter((p) => p.title && p.title.trim().toLowerCase() !== "new project")
    .map(normalizeProject);

  const existingTitles = new Set(
    normalizedProjects.map((p) => p.title.trim().toLowerCase())
  );
  const missingFeatured = EXTRA_FEATURED_PROJECTS.filter(
    (feat) => !existingTitles.has(feat.title.trim().toLowerCase())
  ).map(normalizeProject);

  const projects = [...missingFeatured, ...normalizedProjects];

  return {
    ...data,
    profile: {
      ...data.profile,
      photoUrl: normalizeAssetPath(
        data.profile?.photoUrl || data.profile?.profilePhotoUrl,
        "/static/images/abhishek-ai-corporate.jpg"
      ),
      resumeUrl: normalizeAssetPath(
        data.profile?.resumeUrl,
        "/static/Python_Full_Stack_Developer.pdf"
      ),
      socialLinks: {
        ...data.profile?.socialLinks,
        email:
          !data.profile?.socialLinks?.email ||
          data.profile.socialLinks.email === "gaikwadabhi246@gmail.com"
            ? "abhishekgaikwad2766@gmail.com"
            : data.profile.socialLinks.email,
      },
    },
    projects,
  };
}

export interface SkillCategory {
  id: string;
  label: string;
  items: string[];
}

const SKILL_CATEGORY_MAP: Record<string, keyof typeof CATEGORY_ORDER> = {
  c: "Languages",
  "c++": "Languages",
  python: "Languages",
  javascript: "Languages",
  typescript: "Languages",
  java: "Languages",
  "core java": "Languages",
  flask: "Backend",
  django: "Backend",
  "node.js": "Backend",
  nodejs: "Backend",
  "express.js": "Backend",
  expressjs: "Backend",
  spring: "Backend",
  "spring boot": "Backend",
  html5: "Frontend",
  css3: "Frontend",
  reactjs: "Frontend",
  "react.js": "Frontend",
  react: "Frontend",
  bootstrap: "Frontend",
  jquery: "Frontend",
  tailwind: "Frontend",
  "next.js": "Frontend",
  nextjs: "Frontend",
  postgresql: "Database",
  mongodb: "Database",
  mysql: "Database",
  sql: "Database",
  github: "Tools",
  git: "Tools",
  postman: "Tools",
  "vs code": "Tools",
  eclipse: "Tools",
  intellij: "Tools",
};

const CATEGORY_ORDER = {
  Languages: 0,
  Backend: 1,
  Frontend: 2,
  Database: 3,
  Tools: 4,
} as const;

const DISPLAY_NAME_MAP: Record<string, string> = {
  javascript: "JavaScript",
  python: "Python",
  reactjs: "React.js",
  jquery: "jQuery",
  c: "C",
  "c++": "C++",
  html5: "HTML5",
  css3: "CSS3",
  bootstrap: "Bootstrap",
  "node.js": "Node.js",
  "express.js": "Express.js",
  mongodb: "MongoDB",
  typescript: "TypeScript",
  flask: "Flask",
  django: "Django",
  java: "Java",
  spring: "Spring",
  "spring boot": "Spring Boot",
  "next.js": "Next.js",
  postgresql: "PostgreSQL",
  mysql: "MySQL",
  github: "GitHub",
  postman: "Postman",
  "vs code": "VS Code",
  eclipse: "Eclipse",
  intellij: "IntelliJ",
};

export function groupSkills(
  skills: { technical?: string[]; additional?: string[] },
  experience: { description?: string }[] = []
): SkillCategory[] {
  const buckets: Record<keyof typeof CATEGORY_ORDER, string[]> = {
    Languages: [],
    Backend: [],
    Frontend: [],
    Database: [],
    Tools: [],
  };
  const seen = new Set<string>();

  const addSkill = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    const key = trimmed.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);

    const category = SKILL_CATEGORY_MAP[key] || "Tools";
    const display = DISPLAY_NAME_MAP[key] || trimmed;
    buckets[category].push(display);
  };

  (skills?.technical || []).forEach(addSkill);

  // Include PostgreSQL if mentioned in real experience entries (JSW Infrastructure)
  const expText = experience.map((e) => e.description || "").join(" ").toLowerCase();
  if (expText.includes("postgresql")) {
    addSkill("PostgreSQL");
  }

  // Include MySQL and real Tools from Abhishek's resume PDFs in static/
  ["MySQL", "GitHub", "Postman", "VS Code", "Eclipse", "IntelliJ"].forEach(addSkill);
  (skills?.additional || []).forEach(addSkill);

  return (Object.keys(CATEGORY_ORDER) as Array<keyof typeof CATEGORY_ORDER>).map(
    (label) => ({
      id: label.toLowerCase(),
      label,
      items: buckets[label],
    })
  );
}

/**
 * Fallback directly mirroring data/portfolioData.json so SSR / static inspection
 * never breaks if Flask isn't started yet during build time.
 */
export const FALLBACK_PORTFOLIO_DATA: PortfolioData = normalizePortfolioData({
  profile: {
    name: "Abhishek Gaikwad",
    displayName: "Abhishek",
    title: "Full Stack Developer",
    greeting: "Hello,",
    introLines: [
      "I am a skilled and passionate web developer with experience in",
      "creating visually appealing and user-friendly websites.",
    ],
    profilePhotoUrl: "/static/images/abhishek-ai-corporate.jpg",
    photoUrl: "/static/images/abhishek-ai-corporate.jpg",
    resumeUrl: "/static/Python_Full_Stack_Developer.pdf",
    socialLinks: {
      linkedin: "https://www.linkedin.com/in/abhishek-gaikwad-b6819731b/",
      github: "https://github.com/AbhishekGaikwad45",
      facebook: "https://www.facebook.com/abhishek.gaikwad.77736",
      instagram: "https://www.instagram.com/abhishek_gaikwad_45/",
      email: "abhishekgaikwad2766@gmail.com",
    },
  },
  about: {
    bio: "Hi, I'm Abhishek Gaikwad, a Full-Stack Developer at JSW Infrastructure. I build web applications, develop REST APIs, and automate business processes.\n\nI work with Python, Flask, Django, Java, Spring Boot, and PostgreSQL for backend development, alongside React, Next.js, Node.js, Express.js, and MongoDB for full-stack applications.\n\nI focus on writing clean, maintainable code and building reliable, user-friendly solutions. I'm always learning new technologies and improving my development skills.",
    imageUrl: "/static/images/Devoloper.jpg",
    personalDetails: {
      email: "abhishekgaikwad2766@gmail.com",
      degree: "B Tech 2nd Year",
      city: "Pune & Navi Mumbai",
    },
  },
  skills: {
    technical: [
      "C",
      "HTML5",
      "CSS3",
      "javascript",
      "Bootstrap",
      "JQuery",
      "C++",
      "ReactJs",
      "Node.js",
      "Express.js",
      "MongoDB",
      "TypeScript",
      "python",
      "Flask",
      "Django",
      "Next.js",
      "Java",
      "Spring",
      "Spring Boot",
    ],
    additional: ["GitHub"],
  },
  experience: [
    {
      id: "exp-1",
      role: "Python developer",
      company: "JSW Infrastructure",
      duration: "2026 - Present",
      locations: ["JSW Dharmatar", "JSW JNPT"],
      description:
        "Developing and maintaining full-stack web applications—including PortBird (Port Operations Management System) and PPE Management System—using Python, Flask, Django, and PostgreSQL at JSW Infrastructure. Building REST APIs, implementing backend business logic, integrating databases, and developing dynamic reporting modules for port operations. Working on data processing, SQL queries, application debugging, and performance improvements to ensure accurate operational reports and reliable application workflows.",
    },
  ],
  education: [
    {
      id: "edu-1",
      degree: "Pre Graduation",
      institution: "Savitribai Phule Pune University",
      year: "2020 - 2024",
      details: "",
    },
    {
      id: "edu-1792495446996",
      degree: "Graduation",
      institution: "Dr.Babasaheb Ambedkar Technological University",
      year: "2026 - present",
      details: "",
    },
  ],
  certifications: [
    {
      id: "cert-1",
      name: "Full Stack Web Development",
      issuer: "MERN Stack Certification",
      year: "2025",
      credentialUrl: "",
      imageUrl: "/static/images/web develpment.jpeg",
    },
    {
      id: "cert-1792495573832",
      name: "Full stack Java Development",
      issuer: "Java Full Stack Certification",
      year: "2025",
      credentialUrl: "",
      imageUrl: "/static/images/java.jpeg",
    },
  ],
  projects: [
    ...EXTRA_FEATURED_PROJECTS,
    {
      id: "proj-1",
      title: "Agriculture Product Selling Website",
      description:
        "The Agriculture Product Selling Website is an online platform that connects farmers and agricultural product suppliers with buyers, allowing them to sell fresh produce, seeds, fertilizers, tools, and more directly through a digital storefront.",
      liveLink: "https://agriculture-product-selling-website3.onrender.com",
      resolvedScreenshots: [
        "/static/images/signup form.png",
        "/static/images/contact page.png",
        "/static/images/home page.png",
        "/static/images/wishlist.png",
      ],
    },
    {
      id: "proj-2",
      title: "Freelancer Website",
      description:
        "A comprehensive platform connecting freelancers with clients, allowing users to showcase services, manage requests, and collaborate seamlessly online.",
      liveLink: "https://freelancer-website-bw7d.onrender.com",
      resolvedScreenshots: [
        "/static/images/home.png",
        "/static/images/contact.png",
        "/static/images/login.png",
        "/static/images/account.png",
      ],
    },
    {
      id: "proj-3",
      title: "Music App",
      description:
        "A responsive web-based music application that lets users discover music, explore playlists, listen to favorite tracks, and enjoy a rich audio streaming experience.",
      liveLink: "https://github.com/AbhishekGaikwad45/Music-",
      resolvedScreenshots: [
        "/static/images/homepage.png",
        "/static/images/favorite.png",
        "/static/images/playlist page.png",
        "/static/images/About.png",
        "/static/images/loginpage.png",
        "/static/images/Signuppage.png",
      ],
    },
    {
      id: "proj-4",
      title: "Weather App",
      description:
        "A real-time weather forecasting application providing current conditions, forecasts, and atmospheric data for locations worldwide with a clean UI.",
      liveLink: "https://weather-app-one-eta-14.vercel.app/",
      resolvedScreenshots: [
        "/static/images/wetherHome.png",
        "/static/images/wether.png",
      ],
    },
    {
      id: "proj-5",
      title: "Attendance Management System",
      description:
        "A web-based attendance management portal for educational institutions and organizations featuring teacher registration, login, class-wise attendance marking, and student tracking.",
      liveLink:
        "https://github.com/AbhishekGaikwad45/Attendence-Manegement-System",
      resolvedScreenshots: [
        "/static/images/Teacher Register.png",
        "/static/images/Teacher login.png",
        "/static/images/Mark Attendence.png",
        "/static/images/Add student.png",
        "/static/images/Class wise Attendence.png",
      ],
    },
    {
      id: "proj-6",
      title: "Institute Management System (Spark)",
      description:
        "An end-to-end management system with multi-role dashboards for faculty, students, and counselors, facilitating seamless academic and administrative operations.",
      liveLink: "https://github.com/AbhishekGaikwad45/Instutute_Manegment_sys",
      resolvedScreenshots: [
        "/static/images/i homepage.png",
        "/static/images/faculty dashboard.png",
        "/static/images/student dashboard.png",
        "/static/images/counsellar dashboard.png",
        "/static/images/counselar dashbord.png",
        "/static/images/i login.png",
      ],
    },
  ],
});
