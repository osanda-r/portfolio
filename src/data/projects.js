// src/data/projects.js
// Single source of truth for the Projects workspace.
//
// Every title, description, image, URL and category below is the original
// portfolio data, preserved verbatim. The workspace redesign changes how the
// projects are presented, never what they contain.
import pro1 from "../images/pro1.png";
import pro2 from "../images/pro2.png";
import pro3 from "../images/pro3.png";
import pro4 from "../images/pro4.png";
import pro7 from "../images/pro7.png";
import pro8 from "../images/pro8.png";
import pro9 from "../images/pro9.jpeg";
import pro11 from "../images/pro11.png";
import pro12 from "../images/pro12.png";
import pro13 from "../images/pro13.png";
import githubCover from "../images/github_pro.png";

export { githubCover };

export const projects = [
  {
    title: "EcoTrack - Smart Waste Collection & Reporting System",
    description:
      "Web-based waste management system connecting citizens, municipal administrators, and collection workers. Implemented garbage reporting with photos and map locations, complaint tracking, collection scheduling, task assignment, notifications, and analytics.",
    image: pro11,
    url: "https://ecotrackpluse.netlify.app/",
    tag: "Full Stack",
  },
  {
    title: "OmniDesk-POS ",
    description:
      "OmniDesk-POS is a feature-rich, offline-first Point of Sale (POS) system designed to manage retail sales, inventory, purchasing, reporting, staff permissions, and business operations through a single terminal.Unlike traditional POS systems, OmniDesk-POS focuses on security, financial accuracy, auditability, and hardware-level integration, making it suitable for businesses that need reliable operations without depending on cloud connectivity.",
    image: pro13,
    url: "https://github.com/osanda-r/OmniDesk-POS",
    tag: "Full Stack",
  },
  {
    title: "DocuMind AI - an AI Research & Document Assistant",
    description:
      " PDF text extraction using PyMuPDF, Text chunking and why it is important in RAG, Text embeddings using Sentence Transformers, Semantic search and cosine similarity, Retrieving relevant document sections, Generating context-based answers using an LLM and the Groq API",
    image: pro12,
    url: "https://github.com/osanda-r/documind-ai",
    tag: "AI - Full Stack",
  },
  {
    title: "GovFactory",
    description:
      "Workshop planning system for the Department of Government Factory, Kolonnawa, Sri Lanka.",
    image: pro9,
    url: "https://osanda-r.github.io/GovFactory/",
    tag: "Full Stack",
  },
  {
    title: "Smart Parcel Delivery System",
    description:
      "Logistics management application to automate parcel scheduling and routing.",
    image: githubCover,
    url: "https://github.com/osanda-r/Smart-Parcel-Delivery-System/tree/main/DeliverySystem/src/main/java/com/logistics/delivery",
    tag: "Backend",
  },
  {
    title: "Smart Parking Management System",
    description:
      "IoT-based parking system that automates operations, improves space utilization, and reduces congestion.",
    image: githubCover,
    url: "https://github.com/osanda-r/SmartParkingSystem",
    tag: "IoT",
  },
  {
    title: "Artify",
    description:
      "Full-stack marketplace connecting artisans with consumers through a curated handmade products platform.",
    image: githubCover,
    url: "https://github.com/Roshan-Sandaruwan/Artisan-Marketplace",
    tag: "Full Stack",
  },
  {
    title: "Virtual Mouse",
    description:
      "AI-driven virtual mouse system that lets you control your computer with hand gestures.",
    image: githubCover,
    url: "https://github.com/osanda-r/virtualMouse/blob/main/main.py",
    tag: "AI",
  },
  {
    title: "EduCheck",
    description:
      "A mobile app for tracking attendance and managing student records.",
    image: pro1,
    url: "https://drive.google.com/drive/folders/1AO8XJ7CL6xa9YKgHBEK22ZbIGk8AFT3_?usp=sharing",
    tag: "Mobile",
  },
  {
    title: "Recipe Finder",
    description:
      "A web app for discovering recipes with a clean browsing flow.",
    image: pro2,
    url: "https://github.com/osanda-r/Recipe-Finder",
    tag: "Web App",
  },
  {
    title: "Hotel Management System",
    description:
      "A management system for handling hotel operations and bookings.",
    image: pro3,
    url: "https://github.com/osanda-r/Hotel-Booking-System",
    tag: "Business",
  },
  {
    title: "Student Management System",
    description: "A web app for managing student data and records.",
    image: pro4,
    url: "https://github.com/osanda-r/Student-management-system/tree/main/Student%20Management",
    tag: "Admin",
  },

  {
    title: "Fitness Forge",
    description: "UI/UX design concept for a fitness website experience.",
    image: pro7,
    url: "https://drive.google.com/drive/folders/1ZcSQXvqqGKfdTuDNUQDkNnEAmqBAzuSV?usp=sharing",
    tag: "Design",
  },
  {
    title: "Estate",
    description: "Real estate website concept for home buyers.",
    image: pro8,
    url: "",
    tag: "Concept",
  },
];

// ---------------------------------------------------------------------------
// Recency metadata (used only to order the workspace — it is never displayed).
//
// Each date is a real value taken from either the project's own GitHub
// repository (`pushed_at`) or this portfolio's git history (the date the
// project was first added). Projects that have no reliable date are left out
// of this map and keep their original relative order after the dated ones.
// Keys use the trimmed project title (one stored title has a trailing space).
// ---------------------------------------------------------------------------
const recencyByTitle = new Map([
  // Portfolio git history — date the project was first added.
  ["OmniDesk-POS", "2026-12-16"],
  ["DocuMind AI - an AI Research & Document Assistant", "2026-10-17"],
  ["EcoTrack - Smart Waste Collection & Reporting System", "2026-10-14"],
  ["GovFactory", "2026-08-16"],
  // GitHub repository metadata (pushed_at).
  ["Smart Parcel Delivery System", "2025-08-26"],
  ["Virtual Mouse", "2025-08-19"],
  ["Smart Parking Management System", "2025-06-28"],
  ["Hotel Management System", "2025-03-03"],
  ["Student Management System", "2024-12-16"],
  ["Recipe Finder", "2024-11-15"],
]);

const dateValue = (title) => {
  const value = recencyByTitle.get(title.trim());
  return value ? Date.parse(`${value}T00:00:00Z`) : null;
};

/**
 * Orders projects newest-first using the verified dates above. Projects with
 * no reliable date keep their original order and follow the dated projects,
 * so no date is ever guessed.
 */
export function sortProjectsByRecency(list) {
  return list
    .map((project, index) => ({ project, index, time: dateValue(project.title) }))
    .sort((a, b) => {
      if (a.time !== null && b.time !== null) return b.time - a.time || a.index - b.index;
      if (a.time !== null) return -1;
      if (b.time !== null) return 1;
      return a.index - b.index;
    })
    .map((entry) => entry.project);
}

export const sortedProjects = sortProjectsByRecency(projects);

/**
 * Splits a project's original URL into a GitHub link and/or a live link.
 * Nothing is invented: when the project has no URL both are null, and a
 * GitHub URL is never also presented as a live demo.
 */
export function getProjectLinks(project) {
  const url = (project.url || "").trim();
  if (!url) return { github: null, live: null, liveLabel: null };

  let host;
  try {
    host = new URL(url).hostname.toLowerCase();
  } catch {
    return { github: null, live: url, liveLabel: "Open Project" };
  }

  if (host === "github.com" || host === "www.github.com") {
    return { github: url, live: null, liveLabel: null };
  }

  const isHostedSite =
    host.endsWith(".github.io") ||
    host === "github.io" ||
    host.endsWith(".netlify.app") ||
    host === "netlify.app" ||
    host.endsWith(".vercel.app") ||
    host.endsWith(".pages.dev");

  return { github: null, live: url, liveLabel: isHostedSite ? "Live Demo" : "Open Project" };
}

/**
 * Splits an existing category string into individual tag chips
 * (e.g. "AI - Full Stack" -> ["AI", "Full Stack"]) without changing values.
 */
export function getTagList(tag = "") {
  return tag
    .split(/\s*-\s*/)
    .map((part) => part.trim())
    .filter(Boolean);
}
