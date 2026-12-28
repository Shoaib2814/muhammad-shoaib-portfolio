import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { PrismaClient, SkillCategory, JourneyCategory, JourneyMediaType, MediaKind, PublishStatus } from "@prisma/client";

const prisma = new PrismaClient();

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const key = crypto.scryptSync(password, salt, 64, {
    N: 16384,
    r: 8,
    p: 1,
  });
  return `scrypt:${salt}:${key.toString("hex")}`;
}

async function main() {
  console.log("Seeding Muhammad Shoaib Arain portfolio database...");

  // 1. Owner Admin User (credentials loaded strictly from .env)
  const adminEmail = (process.env.ADMIN_EMAIL || "shoaibrauf2814@gmail.com").toLowerCase().trim();
  const adminName = process.env.ADMIN_NAME || "Muhammad Shoaib Arain";
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminPassword || adminPassword.length < 10) {
    throw new Error(
      "ADMIN_PASSWORD must be set in .env (at least 10 characters) before seeding."
    );
  }

  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: {
      name: adminName,
      passwordHash: hashPassword(adminPassword),
      avatarUrl: "/images/profile/shoaib-avatar.jpg",
    },
    create: {
      email: adminEmail,
      name: adminName,
      passwordHash: hashPassword(adminPassword),
      role: "OWNER",
      avatarUrl: "/images/profile/shoaib-avatar.jpg",
    },
  });

  // 2. Profile Settings (from supplied CV & prompt)
  await prisma.profileSetting.upsert({
    where: { id: "owner" },
    update: {},
    create: {
      id: "owner",
      fullName: "Muhammad Shoaib Arain",
      displayFirst: "Muhammad",
      displayMiddle: "Shoaib",
      displayLast: "Arain",
      shortMonogram: "MS.",
      eyebrow: "Software Engineer",
      roleLine: "Software Engineer | AI/ML & Backend Lead | Cybersecurity Enthusiast",
      tagline:
        "Building Intelligent Digital Solutions Through AI, Engineering & Innovation.",
      heroQuote: "Turning Ideas into Impact with Code.",
      bio: "Forward-thinking Software Engineering graduate (BS SWE, 2026) from the University of Sindh, Jamshoro and Google Cybersecurity Professional Certificate holder with hands-on expertise in Backend & Full-Stack Development (Python/FastAPI, Flask, React.js, Node.js), Edge AI & Computer Vision (YOLOv8, OpenCV, Raspberry Pi), and Information Security. I bridge real-world operational challenges—from emergency fire/smoke surveillance to retail pharmacy ERP & POS hardware—with resilient, thoughtfully engineered software.",
      careerObjective:
        "Demonstrated capability through internships in Machine Learning (FlyRank AI) and Cyber Security (Infotact Solutions), community IT support (Alkhidmat), leading backend & AI integration for ResQPath, and developing & operating the Indus Pharmacy / Medora ERP & POS System. Seeking Software Engineer, Backend/AI Engineer, Cybersecurity Analyst, ERP/MIS Officer, or IT Management Trainee (MTO) roles across tech houses, banking/finance, energy/industry, and public-sector organizations.",
      specialization: "AI/ML & Backend",
      availability:
        "Available for full-time junior roles, graduate trainee programs, and internships across Hyderabad, Karachi, Mirpurkhas, or Remote.",
      targetRoles:
        "Software Engineer, Backend / Python (FastAPI) Developer, AI & Computer Vision Engineer, Junior Cybersecurity Analyst, ERP / MIS Officer, IT Management Trainee (MTO)",
      location: "Jhuddo, Dist. Mirpurkhas / Hyderabad, Sindh, Pakistan",
      email: "shoaibrauf2814@gmail.com",
      phone: "+92 332 7809739",
      graduationYear: "2026",
      portraitUrl: "/images/profile/shoaib-portrait.png",
      avatarUrl: "/images/profile/shoaib-avatar.jpg",
      sectorCards: [
        {
          title: "Software Houses, Tech & AI Startups",
          description:
            "Asynchronous Python/FastAPI, Flask, React.js, Node.js/Express, REST APIs, WebSockets, and production YOLOv8/OpenCV computer vision pipelines.",
        },
        {
          title: "Banking, Finance & Cybersecurity IT",
          description:
            "Google 9-Course Cybersecurity certified; hands-on vulnerability assessment, network traffic analysis, Linux/SQL security, threat detection, and audit logging.",
        },
        {
          title: "Energy, Industry & Emergency Safety",
          description:
            "Edge AI deployment on Raspberry Pi (ResQPath) for real-time fire/smoke detection, occupancy counting, and offline-resilient LAN fallback operations.",
        },
        {
          title: "Healthcare, Retail ERP & Public Sector",
          description:
            "Enterprise Pharmacy ERP & keyboard-first POS with thermal printer drivers (Indus Pharmacy / Medora), relational SQL databases, and community IT infrastructure support.",
        },
      ],
      strengths: [
        {
          title: "Edge-to-Cloud Portability",
          description:
            "Deploying Python services with cross-platform path resolution (pathlib), Linux/PowerShell tooling, and offline LAN continuity.",
        },
        {
          title: "Security & Reliability Mindset",
          description:
            "Combining formal cybersecurity risk training with practical incident logging, threat analysis, and fault-tolerant API design.",
        },
        {
          title: "Business-Ready Systems",
          description:
            "Translating complex operational requirements—multi-unit pharmacy conversions, POS speed, thermal hardware drivers—into dependable software.",
        },
      ],
    },
  });

  // 3. Social Links (ONLY verified values from CV; editable via Admin Panel)
  const socialLinks = [
    {
      platform: "whatsapp",
      label: "WhatsApp",
      url: "https://wa.me/923327809739",
      handle: "+92 332 7809739",
      iconKey: "message-circle",
      isVisible: true,
      sortOrder: 1,
    },
    {
      platform: "linkedin",
      label: "LinkedIn",
      url: "https://www.linkedin.com/in/muhammad-shoaib-arain-522b84265",
      handle: "muhammad-shoaib-arain-522b84265",
      iconKey: "linkedin",
      isVisible: true,
      sortOrder: 2,
    },
    {
      platform: "github",
      label: "GitHub",
      url: "https://github.com/Shoaib2814",
      handle: "@Shoaib2814",
      iconKey: "github",
      isVisible: true,
      sortOrder: 3,
    },
    {
      platform: "email",
      label: "Email",
      url: "mailto:shoaibrauf2814@gmail.com",
      handle: "shoaibrauf2814@gmail.com",
      iconKey: "mail",
      isVisible: true,
      sortOrder: 4,
    },
  ];

  for (const link of socialLinks) {
    await prisma.socialLink.upsert({
      where: { platform: link.platform },
      update: link,
      create: link,
    });
  }

  // 4. Projects (5 Featured Flagship + 4 Utility Projects from CV)
  const projects = [
    {
      slug: "resqpath-ai-iot-smart-surveillance",
      title: "ResQPath — AI & IoT Smart Surveillance",
      subtitle: "Real-Time Edge AI Hazard Detection & Evacuation Guidance Platform",
      category: "AI & Edge IoT",
      shortDesc:
        "Intelligent real-time fire/smoke hazard detection, live zone occupancy tracking, and offline-resilient evacuation surveillance built on dual-YOLOv8, FastAPI, WebSockets, React.js, and Raspberry Pi.",
      problem:
        "Conventional fire alarms detect hazards late, provide zero occupancy visibility to emergency responders, and frequently break or stall when cloud connectivity drops during real incidents.",
      solution:
        "Engineered a dual-YOLOv8 fire and smoke vision pipeline with glare/reflection false-alarm mitigation alongside COCO-based live people counting and zone occupancy tracking. Connected inference streams over asynchronous FastAPI and WebSockets to a live React.js safety dashboard.",
      architecture:
        "Edge Raspberry Pi camera nodes run OpenCV + YOLOv8 inference using cross-platform pathlib resolution. An asynchronous FastAPI + Uvicorn backend streams real-time alert payloads via WebSockets, records automated 5-minute structured JSON incident audit logs, and seamlessly falls back to local LAN operation when external internet fails.",
      impact:
        "Delivers immediate situational awareness, automated post-incident JSON audit trails, and uninterrupted LAN-resilient alerting tailored for industrial sites, campuses, energy facilities, and emergency safety teams.",
      role: "Co-Founder & Backend / AI Integration Lead",
      period: "2026",
      techStack: [
        "Python",
        "FastAPI",
        "Uvicorn",
        "YOLOv8",
        "OpenCV",
        "WebSockets",
        "React.js",
        "Tailwind CSS",
        "Raspberry Pi",
        "pathlib",
      ],
      thumbnailUrl: "/images/projects/resqpath.jpg",
      liveUrl: null,
      githubUrl: "https://github.com/Shoaib2814",
      isFeatured: true,
      status: PublishStatus.PUBLISHED,
      sortOrder: 1,
      images: [
        {
          url: "/images/projects/resqpath.jpg",
          alt: "ResQPath smart building evacuation and Raspberry Pi edge AI dashboard",
          caption: "Smart building hazard command interface & Raspberry Pi edge node.",
          isCover: true,
          sortOrder: 1,
        },
        {
          url: "/images/projects/resqpath-cv.jpg",
          alt: "ResQPath dual-YOLOv8 computer vision corridor detection viewport",
          caption: "Live YOLOv8 detection bounding boxes & WebSocket alert stream timeline.",
          isCover: false,
          sortOrder: 2,
        },
      ],
    },
    {
      slug: "medora-multi-pharmacy-web-erp-pos",
      title: "Medora — Multi-Pharmacy Web ERP & POS",
      subtitle: "Enterprise Pharmacy Inventory, Multi-Unit Pricing & High-Speed Checkout",
      category: "Full-Stack ERP & POS",
      shortDesc:
        "Web-based multi-pharmacy Enterprise Resource Planning (ERP) and keyboard-first Point-of-Sale system evolving from the production Indus Pharmacy platform with batch tracking and thermal printing.",
      problem:
        "Retail and hospital pharmacies juggle multi-unit packaging (boxes, strips, loose tablets), batch expiry controls, category-level discounts, and peak-hour checkout queues where mouse-heavy UIs slow billing.",
      solution:
        "Built a full-stack ERP & inventory platform with automated box/strip/tablet unit conversions, batch-level stock control, discount override rules, and a low-latency keyboard-first POS interface integrated directly with thermal receipt printers.",
      architecture:
        "Python backend APIs paired with relational SQL inventory/batch schemas, responsive JavaScript/HTML5/CSS3 keyboard-driven checkout workflows, and calibrated thermal receipt printer driver formatting.",
      impact:
        "Streamlines daily retail pharmacy operations, reduces billing queue latency during peak hours, and ensures accurate multi-unit pricing and clean invoice summaries across branches.",
      role: "Full-Stack Systems Developer & Pharmacy Operations Lead",
      period: "2026",
      techStack: [
        "Python",
        "JavaScript",
        "HTML5",
        "CSS3",
        "SQL",
        "REST APIs",
        "Thermal Printer Drivers",
        "ERP Design",
      ],
      thumbnailUrl: "/images/projects/medora.jpg",
      liveUrl: null,
      githubUrl: "https://github.com/Shoaib2814",
      isFeatured: true,
      status: PublishStatus.PUBLISHED,
      sortOrder: 2,
      images: [
        {
          url: "/images/projects/medora.jpg",
          alt: "Medora multi-pharmacy ERP and POS dashboard with thermal receipt",
          caption: "Inventory analytics, batch dispensing tracker, and calibrated thermal receipt output.",
          isCover: true,
          sortOrder: 1,
        },
      ],
    },
    {
      slug: "sardar-gobal-and-blade-trilingual-web-app",
      title: "Sardar Gobal & Blade — Trilingual Web App",
      subtitle: "Multilingual Responsive Brand Experience (EN / UR / SD)",
      category: "Web Application",
      shortDesc:
        "Modern responsive trilingual web application designed to deliver a refined digital craft experience seamlessly supporting English, Urdu, and Sindhi audiences across desktop and mobile.",
      problem:
        "Local craft and service brands often lack accessible digital storefronts that respect regional languages alongside crisp modern desktop and mobile usability.",
      solution:
        "Engineered a responsive web application featuring clean language-switching flows supporting LTR and RTL reading layouts, crisp brand presentation, and mobile-first service browsing.",
      architecture:
        "Modular component-driven frontend architecture with structured trilingual dictionary keys, adaptive typography hierarchy for Latin and Arabic-script languages, and fast client-side switching.",
      impact:
        "Expands local brand reach across multilingual communities while maintaining polished visual consistency and effortless booking/navigation on phones and desktops.",
      role: "Full-Stack Web Developer",
      period: "2026",
      techStack: [
        "Next.js",
        "React.js",
        "TypeScript",
        "Tailwind CSS",
        "i18n (EN/UR/SD)",
        "RTL Support",
      ],
      thumbnailUrl: "/images/projects/sardar-gobal.jpg",
      liveUrl: null,
      githubUrl: "https://github.com/Shoaib2814",
      isFeatured: true,
      status: PublishStatus.PUBLISHED,
      sortOrder: 3,
      images: [
        {
          url: "/images/projects/sardar-gobal.jpg",
          alt: "Sardar Gobal & Blade trilingual desktop and mobile web app showcase",
          caption: "Desktop and mobile responsive layouts with EN, UR, and SD language switching.",
          isCover: true,
          sortOrder: 1,
        },
      ],
    },
    {
      slug: "automated-vector-etl-rag-ai-agent-pipeline",
      title: "Automated Vector ETL, RAG & AI Agent Pipeline",
      subtitle: "Structured Document Ingestion, Embedding Indexing & Agentic Retrieval",
      category: "AI & Data Engineering",
      shortDesc:
        "End-to-end automated pipeline transforming raw documents into clean chunked vector embeddings inside a searchable vector store wired to retrieval-augmented generation (RAG) AI agents.",
      problem:
        "Standard LLM applications hallucinate or miss critical domain knowledge when private documents remain unstructured, unindexed, and stale.",
      solution:
        "Designed an automated Vector ETL workflow covering document extraction, normalization, semantic chunking, embedding generation, vector upsertion, and grounded RAG agent orchestration.",
      architecture:
        "Python orchestration pipeline connecting document loaders, text splitters, embedding models, vector database indexing, and LangChain-style tool-augmented retrieval chains behind structured API endpoints.",
      impact:
        "Turns disparate PDFs and operational docs into an up-to-date semantic knowledge base enabling accurate, context-aware question answering and agentic workflow automation.",
      role: "AI / Backend Engineer",
      period: "2026",
      techStack: [
        "Python",
        "LangChain",
        "RAG",
        "Vector ETL",
        "Embeddings",
        "FastAPI",
        "PostgreSQL",
      ],
      thumbnailUrl: "/images/projects/rag-pipeline.jpg",
      liveUrl: null,
      githubUrl: "https://github.com/Shoaib2814",
      isFeatured: true,
      status: PublishStatus.PUBLISHED,
      sortOrder: 4,
      images: [
        {
          url: "/images/projects/rag-pipeline.jpg",
          alt: "Automated Vector ETL, RAG and AI Agent Pipeline 3D architecture",
          caption: "Document ingestion → chunking & embeddings → vector database → AI agent core.",
          isCover: true,
          sortOrder: 1,
        },
      ],
    },
    {
      slug: "custom-voice-first-ai-desktop-assistant",
      title: "Custom Voice-First AI Desktop Assistant",
      subtitle: "Hands-Free Desktop Automation with Conversational AI & Audio Feedback",
      category: "AI & Automation",
      shortDesc:
        "Voice-first desktop assistant combining speech recognition, natural language intent handling, text-to-speech responses, and local OS task automation in a clean responsive interface.",
      problem:
        "Frequent context switching between mouse, keyboard, and repetitive desktop actions slows down everyday research, notes, and system workflows.",
      solution:
        "Built a custom Python-powered voice-first desktop assistant supporting spoken commands, conversational responses, live audio feedback states, and safe local utility task execution.",
      architecture:
        "Modular Python voice loop separating wake/input capture, speech-to-text transcription, intent routing/AI response generation, TTS audio synthesis, and desktop action runners.",
      impact:
        "Delivers fast, intuitive hands-free control for routine desktop tasks, voice queries, and workflow productivity.",
      role: "Python & AI Developer",
      period: "2026",
      techStack: [
        "Python",
        "Speech Recognition",
        "AI Agents",
        "TTS / Audio",
        "Desktop GUI",
        "Automation",
      ],
      thumbnailUrl: "/images/projects/voice-assistant.jpg",
      liveUrl: null,
      githubUrl: "https://github.com/Shoaib2814",
      isFeatured: true,
      status: PublishStatus.PUBLISHED,
      sortOrder: 5,
      images: [
        {
          url: "/images/projects/voice-assistant.jpg",
          alt: "Custom Voice-First AI Desktop Assistant glowing waveform interface",
          caption: "Minimalist glassmorphic voice assistant orb with audio feedback controls.",
          isCover: true,
          sortOrder: 1,
        },
      ],
    },
    {
      slug: "portfolio-generator-python",
      title: "Portfolio Generator with Python",
      subtitle: "CLI Static Portfolio Site Automation Utility",
      category: "Automation & CLI",
      shortDesc:
        "Command-line automation utility converting structured user profile data into clean, static HTML/CSS web portfolio templates.",
      problem: "Developers often rebuild boilerplate portfolio HTML from scratch.",
      solution:
        "Created a structured CLI tool that parses user profile input and outputs responsive static HTML/CSS templates instantly.",
      architecture: "Python CLI workflow with template rendering and clean file output via pathlib.",
      impact: "Accelerates portfolio prototyping with repeatable clean code generation.",
      role: "Developer",
      period: "2025",
      techStack: ["Python", "HTML5", "CSS3", "CLI", "pathlib"],
      thumbnailUrl: "/images/gallery/skills-laptop.jpg",
      liveUrl: null,
      githubUrl: "https://github.com/Shoaib2814",
      isFeatured: false,
      status: PublishStatus.PUBLISHED,
      sortOrder: 6,
      images: [],
    },
    {
      slug: "weekly-activity-tracker",
      title: "Weekly Activity Tracker",
      subtitle: "Desktop Productivity & Habit Monitoring App",
      category: "Desktop Utility",
      shortDesc:
        "Desktop productivity application for daily task logging, time breakdown metrics, and weekly habit monitoring.",
      problem: "Tracking study and engineering time across multiple domains becomes chaotic without simple logging.",
      solution: "Built a clean desktop tracker recording daily tasks and visualizing weekly time summaries.",
      architecture: "Python desktop GUI backed by structured local persistence.",
      impact: "Improves daily focus and weekly accountability for engineering routines.",
      role: "Developer",
      period: "2025",
      techStack: ["Python", "Desktop GUI", "SQLite"],
      thumbnailUrl: "/images/gallery/skills-laptop.jpg",
      liveUrl: null,
      githubUrl: "https://github.com/Shoaib2814",
      isFeatured: false,
      status: PublishStatus.PUBLISHED,
      sortOrder: 7,
      images: [],
    },
    {
      slug: "desktop-gui-calculator-app",
      title: "Desktop GUI Calculator App",
      subtitle: "Responsive Python Desktop Calculator",
      category: "Desktop Utility",
      shortDesc:
        "Responsive desktop GUI calculator application built with Python and clean modern layout styling.",
      problem: "Demonstrating clean event-driven UI state management in desktop Python.",
      solution: "Implemented a modern styled Python GUI calculator handling keyboard and button operations reliably.",
      architecture: "Event-driven desktop interface with clean separation of math engine and layout.",
      impact: "Solidifies GUI layout precision and safe expression evaluation.",
      role: "Developer",
      period: "2025",
      techStack: ["Python", "Desktop GUI"],
      thumbnailUrl: "/images/gallery/skills-laptop.jpg",
      liveUrl: null,
      githubUrl: "https://github.com/Shoaib2814",
      isFeatured: false,
      status: PublishStatus.PUBLISHED,
      sortOrder: 8,
      images: [],
    },
    {
      slug: "real-time-weather-dashboard",
      title: "Real-Time Weather Dashboard",
      subtitle: "REST API Powered Atmospheric Forecast App",
      category: "Web Application",
      shortDesc:
        "Dynamic web application integrating open REST APIs to display live weather forecasts, temperature trends, and atmospheric data.",
      problem: "Users need crisp at-a-glance atmospheric conditions without cluttered portal pages.",
      solution: "Built an async REST API consumer displaying clean live forecasts, temperature trends, and location lookup.",
      architecture: "JavaScript, HTML5/CSS3 frontend fetching normalized live weather JSON endpoints.",
      impact: "Clean API integration, error handling, and responsive data visualization practice.",
      role: "Frontend Developer",
      period: "2025",
      techStack: ["JavaScript", "HTML5", "CSS3", "REST APIs"],
      thumbnailUrl: "/images/gallery/cybersecurity-ops.jpg",
      liveUrl: null,
      githubUrl: "https://github.com/Shoaib2814",
      isFeatured: false,
      status: PublishStatus.PUBLISHED,
      sortOrder: 9,
      images: [],
    },
  ];

  const createdProjects = new Map<string, string>();
  for (const proj of projects) {
    const { images, ...projData } = proj;
    const saved = await prisma.project.upsert({
      where: { slug: projData.slug },
      update: { ...projData },
      create: { ...projData },
    });
    createdProjects.set(saved.slug, saved.id);

    const existingImages = await prisma.projectImage.count({
      where: { projectId: saved.id },
    });
    if (existingImages === 0 && images.length > 0) {
      await prisma.projectImage.createMany({
        data: images.map((img) => ({
          ...img,
          projectId: saved.id,
        })),
      });
    }
  }

  // 5. Skills Matrix (5 required categories)
  const existingSkillCount = await prisma.skill.count();
  if (existingSkillCount === 0) {
    const skillsData: {
      name: string;
      category: SkillCategory;
      level: string;
      description?: string;
      isFeatured?: boolean;
      sortOrder: number;
    }[] = [
      // Languages & Backend
      { name: "Python", category: SkillCategory.LANGUAGES_BACKEND, level: "Core", isFeatured: true, sortOrder: 1 },
      { name: "FastAPI", category: SkillCategory.LANGUAGES_BACKEND, level: "Core", isFeatured: true, sortOrder: 2 },
      { name: "Flask", category: SkillCategory.LANGUAGES_BACKEND, level: "Proficient", sortOrder: 3 },
      { name: "JavaScript", category: SkillCategory.LANGUAGES_BACKEND, level: "Core", isFeatured: true, sortOrder: 4 },
      { name: "TypeScript", category: SkillCategory.LANGUAGES_BACKEND, level: "Proficient", sortOrder: 5 },
      { name: "Node.js", category: SkillCategory.LANGUAGES_BACKEND, level: "Proficient", sortOrder: 6 },
      { name: "Express.js", category: SkillCategory.LANGUAGES_BACKEND, level: "Proficient", sortOrder: 7 },
      { name: "SQL", category: SkillCategory.LANGUAGES_BACKEND, level: "Core", isFeatured: true, sortOrder: 8 },
      { name: "PostgreSQL", category: SkillCategory.LANGUAGES_BACKEND, level: "Proficient", sortOrder: 9 },
      { name: "MongoDB", category: SkillCategory.LANGUAGES_BACKEND, level: "Applied", sortOrder: 10 },
      { name: "SQLite", category: SkillCategory.LANGUAGES_BACKEND, level: "Proficient", sortOrder: 11 },
      { name: "SQLAlchemy", category: SkillCategory.LANGUAGES_BACKEND, level: "Proficient", sortOrder: 12 },
      { name: "REST APIs", category: SkillCategory.LANGUAGES_BACKEND, level: "Core", sortOrder: 13 },
      { name: "WebSockets", category: SkillCategory.LANGUAGES_BACKEND, level: "Applied", sortOrder: 14 },
      { name: "Uvicorn", category: SkillCategory.LANGUAGES_BACKEND, level: "Applied", sortOrder: 15 },
      { name: "PowerShell", category: SkillCategory.LANGUAGES_BACKEND, level: "Working", sortOrder: 16 },

      // Frontend & Mobile
      { name: "React.js", category: SkillCategory.FRONTEND_MOBILE, level: "Core", isFeatured: true, sortOrder: 1 },
      { name: "Next.js", category: SkillCategory.FRONTEND_MOBILE, level: "Proficient", isFeatured: true, sortOrder: 2 },
      { name: "Tailwind CSS", category: SkillCategory.FRONTEND_MOBILE, level: "Core", isFeatured: true, sortOrder: 3 },
      { name: "HTML5 & CSS3", category: SkillCategory.FRONTEND_MOBILE, level: "Core", sortOrder: 4 },
      { name: "Android Development", category: SkillCategory.FRONTEND_MOBILE, level: "Applied", description: "PITP MUET Batch 3, Phase 1", sortOrder: 5 },
      { name: "Responsive UI & RTL", category: SkillCategory.FRONTEND_MOBILE, level: "Proficient", sortOrder: 6 },
      { name: "Framer Motion", category: SkillCategory.FRONTEND_MOBILE, level: "Applied", sortOrder: 7 },

      // AI, ML & Computer Vision
      { name: "YOLOv8 (Dual-Model & COCO)", category: SkillCategory.AI_ML_CV, level: "Core", isFeatured: true, sortOrder: 1 },
      { name: "OpenCV", category: SkillCategory.AI_ML_CV, level: "Core", isFeatured: true, sortOrder: 2 },
      { name: "Model Training & Evaluation", category: SkillCategory.AI_ML_CV, level: "Proficient", sortOrder: 3 },
      { name: "Edge AI Deployment", category: SkillCategory.AI_ML_CV, level: "Applied", sortOrder: 4 },
      { name: "LangChain", category: SkillCategory.AI_ML_CV, level: "Applied", isFeatured: true, sortOrder: 5 },
      { name: "RAG & Vector ETL", category: SkillCategory.AI_ML_CV, level: "Applied", isFeatured: true, sortOrder: 6 },
      { name: "AI Agents", category: SkillCategory.AI_ML_CV, level: "Applied", sortOrder: 7 },
      { name: "Voice-First AI Pipelines", category: SkillCategory.AI_ML_CV, level: "Applied", sortOrder: 8 },

      // Cybersecurity
      { name: "Network Security", category: SkillCategory.CYBERSECURITY, level: "Core", isFeatured: true, sortOrder: 1 },
      { name: "Vulnerability Assessment", category: SkillCategory.CYBERSECURITY, level: "Proficient", isFeatured: true, sortOrder: 2 },
      { name: "Penetration Testing Tools", category: SkillCategory.CYBERSECURITY, level: "Applied", sortOrder: 3 },
      { name: "Risk Management", category: SkillCategory.CYBERSECURITY, level: "Proficient", sortOrder: 4 },
      { name: "Threat Analysis", category: SkillCategory.CYBERSECURITY, level: "Proficient", sortOrder: 5 },
      { name: "Incident Detection & Response", category: SkillCategory.CYBERSECURITY, level: "Proficient", sortOrder: 6 },
      { name: "Audit Log Analysis", category: SkillCategory.CYBERSECURITY, level: "Proficient", sortOrder: 7 },
      { name: "Structured JSON Incident Logging", category: SkillCategory.CYBERSECURITY, level: "Applied", sortOrder: 8 },
      { name: "Linux & SQL Security Tools", category: SkillCategory.CYBERSECURITY, level: "Proficient", sortOrder: 9 },

      // Hardware, IoT & Tools
      { name: "Raspberry Pi", category: SkillCategory.HARDWARE_IOT_TOOLS, level: "Applied", isFeatured: true, sortOrder: 1 },
      { name: "Offline LAN Fallback Systems", category: SkillCategory.HARDWARE_IOT_TOOLS, level: "Applied", sortOrder: 2 },
      { name: "POS Thermal Printer Drivers", category: SkillCategory.HARDWARE_IOT_TOOLS, level: "Applied", isFeatured: true, sortOrder: 3 },
      { name: "Git & GitHub", category: SkillCategory.HARDWARE_IOT_TOOLS, level: "Core", sortOrder: 4 },
      { name: "Linux Shell", category: SkillCategory.HARDWARE_IOT_TOOLS, level: "Proficient", sortOrder: 5 },
      { name: "VS Code", category: SkillCategory.HARDWARE_IOT_TOOLS, level: "Core", sortOrder: 6 },
      { name: "pathlib Cross-Platform", category: SkillCategory.HARDWARE_IOT_TOOLS, level: "Applied", sortOrder: 7 },
    ];

    await prisma.skill.createMany({ data: skillsData });
  }

  // 6. Experience & Leadership (5 requested entries)
  const existingExp = await prisma.experience.count();
  if (existingExp === 0) {
    await prisma.experience.createMany({
      data: [
        {
          role: "Co-Founder & Backend / AI Integration Lead",
          company: "ResQPath",
          location: "TIC, University of Sindh, Jamshoro",
          period: "2026",
          type: "Leadership",
          summary:
            "Co-founded an AI & IoT emergency safety surveillance startup delivering early fire/smoke detection, live occupancy counting, and resilient edge alerting.",
          highlights: [
            "Engineered dual-YOLOv8 fire and smoke vision pipeline with OpenCV and glare/reflection false-alarm mitigation.",
            "Built continuous live human counting and zone occupancy tracking powered by COCO object detection models.",
            "Architected asynchronous FastAPI + WebSocket backend delivering instant dashboard alerts and automated 5-minute JSON incident audit logs.",
            "Optimized Raspberry Pi edge deployment with pathlib cross-platform resolution and offline LAN fallback support.",
          ],
          isCurrent: true,
          status: PublishStatus.PUBLISHED,
          sortOrder: 1,
        },
        {
          role: "Owner & Operations Manager",
          company: "Indus Pharmacy",
          location: "Jhuddo, Dist. Mirpurkhas, Sindh",
          period: "Ongoing",
          type: "Entrepreneurship",
          summary:
            "Manage daily retail pharmacy operations while architecting and deploying the custom Indus Pharmacy ERP & POS system (now evolving into Medora).",
          highlights: [
            "Built enterprise inventory management workflows with batch-level tracking and expiry awareness.",
            "Developed multi-unit conversion and pricing logic across box, strip, and loose tablet quantities with category discount overrides.",
            "Designed a keyboard-first high-speed POS interface and calibrated direct thermal receipt printer drivers.",
          ],
          isCurrent: true,
          status: PublishStatus.PUBLISHED,
          sortOrder: 2,
        },
        {
          role: "Machine Learning Intern",
          company: "FlyRank AI",
          location: "Remote / Hybrid",
          period: "June 2026 – July 2026",
          type: "Internship",
          summary:
            "Contributed to hands-on computer vision and machine learning training pipelines supporting AI-driven business solutions.",
          highlights: [
            "Participated in computer vision and ML model training, dataset preprocessing, and algorithm evaluation workflows.",
            "Assisted in optimizing model inference and integrating ML pipelines into AI-driven business solutions.",
          ],
          isCurrent: false,
          status: PublishStatus.PUBLISHED,
          sortOrder: 3,
        },
        {
          role: "Cyber Security Intern",
          company: "Infotact Solutions",
          location: "Remote / Hybrid",
          period: "July 2026 – September 2026",
          type: "Internship",
          summary:
            "Performed vulnerability assessments, network traffic reviews, and security audit log analysis to reduce operational risks.",
          highlights: [
            "Conducted vulnerability assessments, network traffic analysis, and system security reviews to identify and mitigate operational risks.",
            "Gained practical exposure to penetration testing tools, system defense mechanisms, and security audit log analysis.",
          ],
          isCurrent: false,
          status: PublishStatus.PUBLISHED,
          sortOrder: 4,
        },
        {
          role: "Summer Intern",
          company: "Alkhidmat Summer Internship Program",
          location: "Hyderabad, Sindh",
          period: "July 2026 – August 2026",
          type: "Internship",
          summary:
            "Supported community-driven IT infrastructure operations, digital data organization, and cross-team technical coordination.",
          highlights: [
            "Engaged in community-driven IT infrastructure support and digital data organization.",
            "Coordinated technical workflows across multidisciplinary teams delivering community services.",
          ],
          isCurrent: false,
          status: PublishStatus.PUBLISHED,
          sortOrder: 5,
        },
      ],
    });
  }

  // 7. Education (all 4 from CV)
  const existingEdu = await prisma.education.count();
  if (existingEdu === 0) {
    await prisma.education.createMany({
      data: [
        {
          degree: "Bachelor of Science in Software Engineering (BS SWE)",
          field: "Software Engineering",
          institution: "University of Sindh, Jamshoro",
          location: "Jamshoro, Sindh",
          period: "Graduation Year: 2026",
          grade: "Department of Software Engineering",
          description:
            "Faculty of Engineering & Technology — core focus on Backend Systems, AI/ML, Computer Vision, Databases, and Information Security.",
          sortOrder: 1,
        },
        {
          degree: "Associate Degree in Arts (ADA)",
          field: "Higher Education Credential",
          institution: "Allama Iqbal Open University (AIOU)",
          location: "Pakistan",
          period: "Higher Education",
          grade: "ADA Credential",
          description: "Interdisciplinary higher education credential broadening communication and analytical foundations.",
          sortOrder: 2,
        },
        {
          degree: "Intermediate (Pre-Engineering)",
          field: "Pre-Engineering",
          institution: "Government Boys Higher Secondary School, Jhuddo",
          location: "Jhuddo, Sindh",
          period: "Completed: 2022",
          grade: "Grade A1",
          description: "Strong foundation in mathematics, physics, and analytical problem solving.",
          sortOrder: 3,
        },
        {
          degree: "Matriculation",
          field: "Science",
          institution: "Crescent Model School, Jhuddo",
          location: "Jhuddo, Sindh",
          period: "Completed: 2020",
          grade: "Grade A",
          description: "Secondary school certificate with distinction in science and mathematics.",
          sortOrder: 4,
        },
      ],
    });
  }

  // 8. Certifications (including all 9 exact Google Cybersecurity courses)
  const existingCert = await prisma.certification.count();
  if (existingCert === 0) {
    await prisma.certification.createMany({
      data: [
        {
          title: "Google Cybersecurity Professional Certificate",
          issuer: "Google via Coursera",
          year: "2026",
          badgeLabel: "9-Course Specialization",
          description:
            "Comprehensive hands-on cybersecurity specialization covering risk management, networks, Linux/SQL tooling, threat detection, incident response, and Python security automation.",
          modules: [
            "Course 1: Foundations of Cybersecurity",
            "Course 2: Play It Safe: Manage Security Risks",
            "Course 3: Connect & Protect: Networks & Network Security",
            "Course 4: Tools of the Trade: Linux and SQL",
            "Course 5: Assets, Threats, and Vulnerabilities",
            "Course 6: Sound the Alarm: Detection and Response",
            "Course 7: Automate Cybersecurity Tasks with Python",
            "Course 8: Put It to Work: Prepare for Cybersecurity Jobs",
            "Course 9: Accelerate Your Job Search with AI",
          ],
          sortOrder: 1,
        },
        {
          title: "Python Programming — PITP MUET",
          issuer: "Mehran University of Engineering & Technology (MUET)",
          year: "Batch 2, Phase 1",
          badgeLabel: "People's IT Programme",
          description:
            "Hands-on Python programming track under the People's Information Technology Programme (PITP) covering scripting, automation, and software fundamentals.",
          modules: ["Python Fundamentals", "Automation & Scripting", "Problem Solving"],
          sortOrder: 2,
        },
        {
          title: "Android Application Development — PITP MUET",
          issuer: "Mehran University of Engineering & Technology (MUET)",
          year: "Batch 3, Phase 1",
          badgeLabel: "People's IT Programme",
          description:
            "Practical Android application development certification under the People's Information Technology Programme (PITP).",
          modules: ["Android UI Layouts", "Mobile App Logic", "Component Lifecycle"],
          sortOrder: 3,
        },
        {
          title: "Cybersecurity Training Program",
          issuer: "AshreiTech Academy & Punjab AI & Cybersecurity Initiative (PACI)",
          year: "2026",
          badgeLabel: "Specialized Security Training",
          description:
            "Focused specialized training strengthening practical defensive security, threat awareness, and incident readiness.",
          modules: ["Applied Cyber Defense", "Threat Awareness", "Security Readiness"],
          sortOrder: 4,
        },
      ],
    });
  }

  // 9. Journey & Milestones (filterable timeline grounded in supplied CV/brief)
  const existingJourney = await prisma.journeyPost.count();
  if (existingJourney === 0) {
    await prisma.journeyPost.createMany({
      data: [
        {
          title: "ResQPath Smart Surveillance Launch at TIC",
          category: JourneyCategory.PROJECT,
          dateLabel: "2026",
          sortDate: new Date("2026-10-01"),
          summary:
            "Led backend & AI integration for ResQPath at TIC, University of Sindh—combining dual-YOLOv8 hazard detection, WebSockets, and Raspberry Pi edge resilience.",
          content:
            "ResQPath grew out of a mission to detect fire and smoke early while keeping emergency responders informed with live zone occupancy counts—even during total internet outages. Built with FastAPI, OpenCV, YOLOv8, React.js, and local LAN fallback.",
          location: "TIC, University of Sindh, Jamshoro",
          mediaType: JourneyMediaType.IMAGE,
          mediaUrl: "/images/projects/resqpath.jpg",
          thumbnailUrl: "/images/projects/resqpath.jpg",
          status: PublishStatus.PUBLISHED,
          sortOrder: 1,
        },
        {
          title: "BS Software Engineering Graduation",
          category: JourneyCategory.MILESTONE,
          dateLabel: "2026",
          sortDate: new Date("2026-09-25"),
          summary:
            "Graduating with a Bachelor of Science in Software Engineering from the Department of Software Engineering, University of Sindh, Jamshoro.",
          content:
            "Culminated four years of software engineering study across backend architecture, artificial intelligence, computer vision, relational databases, and cybersecurity with production-ready capstone and industry systems.",
          location: "University of Sindh, Jamshoro",
          mediaType: JourneyMediaType.IMAGE,
          mediaUrl: "/images/gallery/skills-laptop.jpg",
          thumbnailUrl: "/images/gallery/skills-laptop.jpg",
          status: PublishStatus.PUBLISHED,
          sortOrder: 2,
        },
        {
          title: "Cyber Security Internship — Infotact Solutions",
          category: JourneyCategory.MILESTONE,
          dateLabel: "Jul – Sep 2026",
          sortDate: new Date("2026-09-10"),
          summary:
            "Applied vulnerability assessments, network traffic analysis, penetration testing tools, and audit log reviews in real operational settings.",
          content:
            "Translated the Google 9-Course Cybersecurity specialization into hands-on defensive practice, strengthening risk identification, system defense workflows, and structured audit log analysis.",
          location: "Remote / Hybrid",
          mediaType: JourneyMediaType.IMAGE,
          mediaUrl: "/images/gallery/cybersecurity-ops.jpg",
          thumbnailUrl: "/images/gallery/cybersecurity-ops.jpg",
          status: PublishStatus.PUBLISHED,
          sortOrder: 3,
        },
        {
          title: "Alkhidmat Summer Internship Program",
          category: JourneyCategory.EVENT,
          dateLabel: "Jul – Aug 2026",
          sortDate: new Date("2026-08-15"),
          summary:
            "Contributed to community-driven IT infrastructure support, digital data organization, and technical workflow coordination in Hyderabad.",
          content:
            "Worked alongside dedicated teams in Hyderabad supporting reliable community technology infrastructure and streamlined digital record workflows.",
          location: "Hyderabad, Sindh",
          mediaType: JourneyMediaType.NONE,
          status: PublishStatus.PUBLISHED,
          sortOrder: 4,
        },
        {
          title: "Machine Learning Internship — FlyRank AI",
          category: JourneyCategory.MILESTONE,
          dateLabel: "Jun – Jul 2026",
          sortDate: new Date("2026-07-15"),
          summary:
            "Worked across computer vision model training, dataset preprocessing, evaluation workflows, and inference optimization.",
          content:
            "Deepened practical ML engineering rigor—curating clean datasets, evaluating computer vision metrics, and integrating optimized inference pipelines into business-ready solutions.",
          location: "Remote / Hybrid",
          mediaType: JourneyMediaType.IMAGE,
          mediaUrl: "/images/projects/rag-pipeline.jpg",
          thumbnailUrl: "/images/projects/rag-pipeline.jpg",
          status: PublishStatus.PUBLISHED,
          sortOrder: 5,
        },
        {
          title: "Medora & Indus Pharmacy ERP Deployment",
          category: JourneyCategory.PROJECT,
          dateLabel: "2026",
          sortDate: new Date("2026-05-10"),
          summary:
            "Shipped keyboard-first POS billing, multi-unit tablet/strip/box conversion pricing, batch tracking, and direct thermal printing.",
          content:
            "Engineered to solve real daily bottlenecks inside Indus Pharmacy and evolving into Medora—a modern multi-pharmacy web ERP & POS platform designed for speed and inventory accuracy.",
          location: "Jhuddo, Dist. Mirpurkhas",
          mediaType: JourneyMediaType.IMAGE,
          mediaUrl: "/images/projects/medora.jpg",
          thumbnailUrl: "/images/projects/medora.jpg",
          status: PublishStatus.PUBLISHED,
          sortOrder: 6,
        },
        {
          title: "Computer Vision Detection Corridor Preview",
          category: JourneyCategory.PHOTO,
          dateLabel: "2026",
          sortDate: new Date("2026-04-20"),
          summary:
            "Visual frame highlighting dual-YOLOv8 hazard localization, zone occupancy dots, and live WebSocket pulse monitoring.",
          content:
            "Showcasing how computer vision bounding boxes combine with glare/reflection mitigation and structured JSON incident audit trails for dependable building safety.",
          location: "ResQPath Engineering Lab",
          mediaType: JourneyMediaType.IMAGE,
          mediaUrl: "/images/projects/resqpath-cv.jpg",
          thumbnailUrl: "/images/projects/resqpath-cv.jpg",
          status: PublishStatus.PUBLISHED,
          sortOrder: 7,
        },
        {
          title: "Google Cybersecurity Certificate Completed",
          category: JourneyCategory.MILESTONE,
          dateLabel: "2026",
          sortDate: new Date("2026-03-01"),
          summary:
            "Completed all 9 courses of the Google Cybersecurity Professional Certificate via Coursera alongside specialized PACI & AshreiTech training.",
          content:
            "Covered foundations, security risk management, network security, Linux & SQL tooling, threat analysis, detection & response, Python automation, job readiness, and AI-assisted workflows.",
          location: "Coursera • PACI",
          mediaType: JourneyMediaType.IMAGE,
          mediaUrl: "/images/gallery/cybersecurity-ops.jpg",
          thumbnailUrl: "/images/gallery/cybersecurity-ops.jpg",
          status: PublishStatus.PUBLISHED,
          sortOrder: 8,
        },
        {
          title: "Voice-First AI Assistant & RAG Prototype",
          category: JourneyCategory.PHOTO,
          dateLabel: "2026",
          sortDate: new Date("2026-02-10"),
          summary:
            "Built voice-first desktop assistant interactions and automated Vector ETL pipelines powering grounded AI agents.",
          content:
            "Explored multimodal voice command feedback and structured embedding pipelines to automate personal productivity and knowledge retrieval.",
          location: "Personal R&D",
          mediaType: JourneyMediaType.IMAGE,
          mediaUrl: "/images/projects/voice-assistant.jpg",
          thumbnailUrl: "/images/projects/voice-assistant.jpg",
          status: PublishStatus.PUBLISHED,
          sortOrder: 9,
        },
        {
          title: "Academic Foundations: Pre-Engineering Grade A1",
          category: JourneyCategory.MILESTONE,
          dateLabel: "2020 – 2022",
          sortDate: new Date("2022-08-01"),
          summary:
            "Earned Matriculation Grade A (2020, Crescent Model School) and Intermediate Pre-Engineering Grade A1 (2022, GBHSS Jhuddo).",
          content:
            "Consistent academic excellence in mathematics and sciences paved the way to Software Engineering at the University of Sindh, Jamshoro.",
          location: "Jhuddo, Sindh",
          mediaType: JourneyMediaType.NONE,
          status: PublishStatus.PUBLISHED,
          sortOrder: 10,
        },
      ],
    });
  }

  // 10. Media Library items
  const existingMedia = await prisma.mediaItem.count();
  if (existingMedia === 0) {
    await prisma.mediaItem.createMany({
      data: [
        {
          title: "Muhammad Shoaib Arain Portrait",
          alt: "Studio portrait of Muhammad Shoaib Arain",
          caption: "Hero profile portrait (transparent studio cutout).",
          kind: MediaKind.IMAGE,
          category: "Profile",
          url: "/images/profile/shoaib-portrait.png",
          thumbnailUrl: "/images/profile/shoaib-avatar.jpg",
          provider: "local",
          mimeType: "image/png",
        },
        {
          title: "ResQPath Command Center",
          alt: "ResQPath smart building surveillance dashboard and Raspberry Pi edge node",
          caption: "Flagship project showcase thumbnail.",
          kind: MediaKind.IMAGE,
          category: "Projects",
          url: "/images/projects/resqpath.jpg",
          thumbnailUrl: "/images/projects/resqpath.jpg",
          provider: "local",
          mimeType: "image/jpeg",
          projectId: createdProjects.get("resqpath-ai-iot-smart-surveillance") ?? null,
        },
        {
          title: "ResQPath CV Pipeline Viewport",
          alt: "YOLOv8 computer vision corridor detection viewport",
          caption: "Secondary case-study gallery visual for ResQPath.",
          kind: MediaKind.IMAGE,
          category: "Projects",
          url: "/images/projects/resqpath-cv.jpg",
          thumbnailUrl: "/images/projects/resqpath-cv.jpg",
          provider: "local",
          mimeType: "image/jpeg",
          projectId: createdProjects.get("resqpath-ai-iot-smart-surveillance") ?? null,
        },
        {
          title: "Medora Pharmacy ERP & POS",
          alt: "Medora multi-pharmacy web ERP and thermal receipt dashboard",
          caption: "ERP, batch tracking, and thermal receipt interface showcase.",
          kind: MediaKind.IMAGE,
          category: "Projects",
          url: "/images/projects/medora.jpg",
          thumbnailUrl: "/images/projects/medora.jpg",
          provider: "local",
          mimeType: "image/jpeg",
          projectId: createdProjects.get("medora-multi-pharmacy-web-erp-pos") ?? null,
        },
        {
          title: "Sardar Gobal & Blade Trilingual App",
          alt: "Trilingual EN/UR/SD desktop and mobile web app showcase",
          caption: "Responsive multilingual web app presentation.",
          kind: MediaKind.IMAGE,
          category: "Projects",
          url: "/images/projects/sardar-gobal.jpg",
          thumbnailUrl: "/images/projects/sardar-gobal.jpg",
          provider: "local",
          mimeType: "image/jpeg",
          projectId: createdProjects.get("sardar-gobal-and-blade-trilingual-web-app") ?? null,
        },
        {
          title: "Automated Vector ETL & RAG Pipeline",
          alt: "3D architecture diagram of document ingestion, vector DB, and AI agent core",
          caption: "Vector embedding ETL and RAG orchestration visual.",
          kind: MediaKind.IMAGE,
          category: "AI & ML",
          url: "/images/projects/rag-pipeline.jpg",
          thumbnailUrl: "/images/projects/rag-pipeline.jpg",
          provider: "local",
          mimeType: "image/jpeg",
          projectId: createdProjects.get("automated-vector-etl-rag-ai-agent-pipeline") ?? null,
        },
        {
          title: "Voice-First AI Desktop Assistant",
          alt: "Glowing voice waveform orb inside minimalist desktop window",
          caption: "Voice-first desktop automation visual.",
          kind: MediaKind.IMAGE,
          category: "AI & ML",
          url: "/images/projects/voice-assistant.jpg",
          thumbnailUrl: "/images/projects/voice-assistant.jpg",
          provider: "local",
          mimeType: "image/jpeg",
          projectId: createdProjects.get("custom-voice-first-ai-desktop-assistant") ?? null,
        },
        {
          title: "Cybersecurity Operations & Defense",
          alt: "Purple glass shield hovering over network topology mesh",
          caption: "Google Cybersecurity & Infotact security operations visual.",
          kind: MediaKind.IMAGE,
          category: "Cybersecurity",
          url: "/images/gallery/cybersecurity-ops.jpg",
          thumbnailUrl: "/images/gallery/cybersecurity-ops.jpg",
          provider: "local",
          mimeType: "image/jpeg",
        },
      ],
    });
  }

  // 11. Active Resume File (uses Muhammad Shoaib's real uploaded 4-page CV PDF)
  const existingResume = await prisma.resumeFile.count();
  if (existingResume === 0) {
    const cvPath = path.resolve(process.cwd(), "storage", "uploads", "cv", "muhammad-shoaib-cv.pdf");
    let sizeBytes = 202422;
    try {
      const stat = await fs.stat(cvPath);
      sizeBytes = stat.size;
    } catch {
      // keep fallback size
    }
    await prisma.resumeFile.create({
      data: {
        title: "Muhammad Shoaib — Software Engineer CV (2026)",
        originalName: "Muhammad-Shoaib-Software-Engineer-CV.pdf",
        storageKey: "cv/muhammad-shoaib-cv.pdf",
        publicUrl: "/api/resume/download",
        provider: "local",
        mimeType: "application/pdf",
        sizeBytes,
        isActive: true,
      },
    });
  }

  // 12. Initial genuine ActivityLog entry (no fabricated messages or fake traffic)
  const existingLogs = await prisma.activityLog.count();
  if (existingLogs === 0) {
    await prisma.activityLog.createMany({
      data: [
        {
          action: "SEED",
          entityType: "SYSTEM",
          description: "Portfolio database initialized with Muhammad Shoaib's verified CV profile.",
        },
        {
          action: "CREATE",
          entityType: "PROJECT",
          description: "Published 5 flagship showcase projects and 4 utility projects.",
        },
        {
          action: "UPLOAD",
          entityType: "RESUME",
          description: "Activated Muhammad-Shoaib-Software-Engineer-CV.pdf for public download.",
        },
      ],
    });
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
