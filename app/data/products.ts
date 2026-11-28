export interface ProductFeature {
  title: string;
  description: string;
}

export interface ProductGalleryItem {
  src: string;
  caption: string;
  tag: string;
}

export interface Product {
  slug: string;
  name: string;
  tagline: string;
  category: string;
  role: string;
  timeline: string;
  badge: string;
  summary: string;
  overview: string[];
  features: ProductFeature[];
  gallery: ProductGalleryItem[];
  techStack: string[];
  liveUrl?: string;
  status: string;
}

export const products: Product[] = [
  {
    slug: "ambrilindo",
    name: "Ambrilindo Arena Desktop",
    tagline: "Offline venue app for running karate tournaments: brackets, schedules, scoring and results",
    category: "Tournament Engine",
    role: "Co-Founder & Lead Developer",
    timeline: "Since 2024",
    badge: "Desktop / LAN",
    summary:
      "The app the organising committee runs at the venue. One laptop holds the tournament database and serves the arena scoreboards, operator and jury tablets over the venue network, with no internet needed during the event.",
    overview: [
      "Rebuilt in 2026 as a native desktop app (Tauri, SvelteKit and Rust) to replace the earlier Django venue server, so the venue laptop no longer needs Python installed and ships as a single Windows installer.",
      "The main computer runs a built-in web server on the venue network. Scoreboards, operator consoles, jury and chief-referee tablets, coach challenge screens and marshalling displays open in any browser on the same Wi-Fi.",
      "Covers the whole event: athlete and team registration, drawing brackets, a multi-day schedule across tatami, live scoring, WKF repechage, and printable result books and medal tallies.",
      "Results queue up and sync to ambrilindo.com when a connection is available, so spectators can follow brackets and medal tallies online."
    ],
    features: [
      {
        title: "Arena Scoreboard",
        description: "Full-screen scoreboard for the TV at each tatami, for Kata and Kumite, with timer, points, penalties and a video-review challenge overlay."
      },
      {
        title: "Brackets & Repechage",
        description: "Draws brackets that keep athletes from the same club apart, generates WKF repechage pools for bronze, and runs round-robin pools for small categories."
      },
      {
        title: "Multi-Day Schedule",
        description: "Lays categories out across days, sessions and tatami, estimates timing, and flags athletes scheduled in two places at once."
      },
      {
        title: "Tatami, Operator & Jury Screens",
        description: "Each tatami gets its own scoreboard, operator console and jury tablets, joined over the venue network by link or QR code."
      },
      {
        title: "Results, Medal Tally & Printing",
        description: "Per-category winners, medal tallies by club and contingent, and printable PDF bracket and result books."
      },
      {
        title: "Offline-First Web Sync",
        description: "A first-in, first-out queue sends finished matches to ambrilindo.com, retries when the connection drops, and can be paused per event."
      }
    ],
    gallery: [
      {
        src: "/images/products/ambrilindo-scoreboard.png",
        caption: "Arena scoreboard shown on the TV at each tatami",
        tag: "Scoreboard"
      },
      {
        src: "/images/products/ambrilindo-bracket.png",
        caption: "Kumite bracket with match results and the podium from PORPROV VIII Kaltim 2026",
        tag: "Brackets"
      },
      {
        src: "/images/products/ambrilindo-schedule.png",
        caption: "Three-day schedule across sessions and tatami",
        tag: "Schedule"
      },
      {
        src: "/images/products/ambrilindo-medals.png",
        caption: "Medal tally by club, with gold, silver and bronze counts",
        tag: "Medal Tally"
      },
      {
        src: "/images/products/ambrilindo-tatami-overview.png",
        caption: "Tatami overview with links to each scoreboard, operator and jury screen",
        tag: "Tatami"
      }
    ],
    techStack: ["Rust", "Tauri", "SvelteKit", "TypeScript", "Tokio", "Axum", "SQLite (sqlx)", "WebSockets"],
    status: "Active in Production"
  },
  {
    slug: "ambrilindo-vr",
    name: "Ambrilindo VR",
    tagline: "High-performance multi-camera video review & instant replay for WKF karate officiating",
    category: "Video Review & Desktop Engine",
    role: "Systems & Software Developer",
    timeline: "Since 2026",
    badge: "Desktop / Rust",
    summary:
      "Multi-camera video review and instant replay for WKF karate referees. It records every camera around the tatami, and when a coach challenges a call the referees can replay the moment from all angles, frame by frame. Built in Rust with egui and native Windows Media Foundation.",
    overview: [
      "Keeps the last 60 seconds of every camera in a memory buffer with a set RAM cap, so scrubbing back through a disputed exchange is instant and doesn't wait on the disk.",
      "Pressing S saves the last few seconds from all angles as one session, and Record captures a whole match. Sessions can be renamed, locked against deletion and reopened later.",
      "Recordings are kept as the cameras' own MJPEG frames so they save in about a second. Between matches the app re-encodes older sessions to H.264 in the background, about 15 times smaller, and stops the moment a new recording starts.",
      "When several cameras share one USB hub, each camera steps its resolution down automatically so the link isn't overloaded. A disk meter warns before the laptop runs out of space."
    ],
    features: [
      {
        title: "Multi-Camera Live View",
        description: "Layouts from 1x1 up to 2x4 for up to 8 USB cameras, with one-click camera assignment, rescanning and automatic reconnection."
      },
      {
        title: "Instant Multi-Angle Replay",
        description: "All angles play back in sync with frame stepping, 0.1x to 2x speed, in/out marks and looping."
      },
      {
        title: "Match Sessions",
        description: "Quick-save the last seconds or record a whole match. Sessions are bundled per match, renamable and lockable."
      },
      {
        title: "Referee Screen & Compare",
        description: "A separate full-screen referee window for a second monitor (F2), side-by-side compare mode (C), and on-screen drawing to mark up a frame."
      },
      {
        title: "Adaptive Camera Quality",
        description: "Watches USB bandwidth and lowers each camera's mode step by step so several cameras can share one hub on a venue laptop."
      },
      {
        title: "Background H.264 Compression",
        description: "Saves instantly as MJPEG, then compresses older sessions to H.264 between matches to save disk space."
      }
    ],
    gallery: [
      {
        src: "/images/products/ambrilindo-vr-replay.png",
        caption: "Four-camera console paused in replay, with the saved session list and the timeline controls",
        tag: "Replay Console"
      },
      {
        src: "/images/products/ambrilindo-vr-referee.png",
        caption: "Full-screen referee window for the second monitor",
        tag: "Referee Screen"
      }
    ],
    techStack: [
      "Rust",
      "egui / eframe",
      "Windows Media Foundation",
      "Win32 API",
      "Rayon",
      "zune-jpeg",
      "MJPEG",
      "H.264"
    ],
    status: "Active in Production"
  },
  {
    slug: "ambrilindo-web",
    name: "Ambrilindo Web Portal",
    tagline: "Public portal for tournament registration & live brackets",
    category: "Web Platform",
    role: "Software Developer",
    timeline: "Since 2024",
    badge: "Cloud Platform",
    summary:
      "ambrilindo.com, the public side of Ambrilindo. Contingents register their athletes online before an event, and during and after it anyone can follow live brackets, medal rankings and event photos.",
    overview: [
      "Contingents sign up, register individual athletes and teams per event, and upload their documents. The committee reviews registrations from an admin dashboard.",
      "During a tournament the venue app pushes results here, so live brackets and the active tatami update for spectators and coaches on their phones.",
      "Results build up across events into athlete and contingent rankings with medal counts and points, plus a photo gallery per event.",
      "Self-hosted on a VPS with Docker Compose (Django, Redis and Caddy), with SQLite in WAL mode, private media for athlete documents, and license-scoped sync from the desktop app."
    ],
    features: [
      {
        title: "Online Registration",
        description: "Contingents register athletes and teams per event with category and age rules and document upload."
      },
      {
        title: "Live Brackets",
        description: "Brackets and the active tatami update while the event runs, fed by the venue app."
      },
      {
        title: "Athlete & Contingent Rankings",
        description: "Medal counts and points across all events, with a profile page for every athlete and contingent."
      },
      {
        title: "Event Gallery",
        description: "Photos grouped by event, with bulk upload that can resume and skips duplicates."
      },
      {
        title: "WhatsApp & Email Notifications",
        description: "Registration and account messages sent through the Fonnte WhatsApp API and email."
      }
    ],
    gallery: [
      {
        src: "/images/products/ambrilindo-web-home.png",
        caption: "ambrilindo.com homepage",
        tag: "Homepage"
      },
      {
        src: "/images/products/ambrilindo-web-calendar.png",
        caption: "Event calendar with registration status",
        tag: "Events"
      },
      {
        src: "/images/products/ambrilindo-web-ranking.png",
        caption: "Contingent ranking by medals and points",
        tag: "Rankings"
      },
      {
        src: "/images/products/ambrilindo-web-gallery.png",
        caption: "Photo gallery grouped by event",
        tag: "Gallery"
      }
    ],
    techStack: ["Python", "Django", "Django Channels", "Redis", "SQLite (WAL)", "Docker Compose", "Caddy", "Fonnte WhatsApp API"],
    liveUrl: "https://www.ambrilindo.com",
    status: "Live (ambrilindo.com)"
  },
  {
    slug: "ajs",
    name: "Atika Shipping Agency (AJS)",
    tagline: "Maritime operations platform with automated Textract OCR & TF-IDF document classification",
    category: "Operations & Document AI",
    role: "Fullstack Developer",
    timeline: "2025",
    badge: "Operations & Document AI",
    summary:
      "Enterprise operations platform built for PT Atika Jaya Samudera. Streamlines port agency workflows with vessel service tracking, field crew task delegation, attendance logs, and an asynchronous document processing pipeline powered by AWS Textract and scikit-learn TF-IDF classification.",
    overview: [
      "Custom-built for PT Atika Jaya Samudera to digitize port logistics, shipping agency workflows, and vessel service requests.",
      "Features an automated document intelligence pipeline: uploads maritime files to AWS S3, extracts text asynchronously using AWS Textract, and automatically classifies documents (port clearances, manifests, bills of lading) using TF-IDF vectorization and cosine similarity.",
      "Provides operational control boards for dispatching field crew tasks linked to shipments, tracking vessel milestones (IMO), and logging photo-verified field attendance.",
      "Built on an asynchronous worker architecture using Celery and Redis to handle heavy OCR extraction jobs and chunked S3 uploads without blocking user interactions."
    ],
    features: [
      {
        title: "Vessel Shipment & Service Tracking",
        description: "End-to-end tracking of port clearance, bunkering, crew changes, and ship supply requests with status logs."
      },
      {
        title: "AWS Textract Document OCR",
        description: "Asynchronous text extraction pipeline for single-page and multi-page maritime PDFs and scanned documents."
      },
      {
        title: "TF-IDF Machine Learning Classification",
        description: "Automated document categorization using scikit-learn TF-IDF vectorization and cosine similarity scoring against document categories."
      },
      {
        title: "Field Crew Tasks & Attendance",
        description: "Daily task delegation linked to active shipments, paired with photo-verified field crew attendance records."
      },
      {
        title: "Asynchronous Celery & Redis Pipeline",
        description: "Background processing queue for chunked S3 uploads, progress callbacks, and live task logging."
      }
    ],
    gallery: [
      {
        src: "/images/products/ajs-dashboard.png",
        caption: "Operational monitoring dashboard with shipment status and field task list",
        tag: "Operations Dashboard"
      },
      {
        src: "/images/products/ajs-dokumen.png",
        caption: "Digital document warehouse with AWS Textract OCR and automated categorization",
        tag: "Document AI"
      },
      {
        src: "/images/products/ajs-shipment.png",
        caption: "Vessel shipment management and active service tracking",
        tag: "Shipments"
      },
      {
        src: "/images/products/ajs-landing.png",
        caption: "Public company landing page with vessel services overview",
        tag: "Landing Page"
      }
    ],
    techStack: [
      "Python",
      "Django",
      "Celery",
      "Redis",
      "AWS S3",
      "AWS Textract",
      "scikit-learn",
      "NumPy",
      "PostgreSQL",
      "Bootstrap",
      "JavaScript"
    ],
    status: "Completed"
  },
  {
    slug: "magerpol",
    name: "MagerPOL",
    tagline: "Internship marketplace connecting POLNES students with local businesses",
    category: "Campus and business platform",
    role: "Fullstack Developer",
    timeline: "2025",
    badge: "Hackathon",
    summary:
      "Our hackathon project for Infinite DevFest Vol. 4. MagerPOL (Magang Bareng Polnes) helps Politeknik Negeri Samarinda students who struggle to find internships. Local businesses (UMKM) register, get vetted by the campus, and post openings that students can apply to with their CV.",
    overview: [
      "Built as a team during the Infinite DevFest Vol. 4 hackathon.",
      "Three separate portals in one Django app: students browse and apply for openings, businesses publish openings and review applicants, and the campus approves which businesses are allowed on the platform.",
      "Businesses go through a vetting step: they submit their details, logo and a proposal document, and the campus accepts or rejects them before their openings reach students.",
      "Openings carry application and internship date ranges, and their status (upcoming, open, closed) is worked out from today's date instead of being set by hand.",
      "Applicant CVs can be screened in bulk: the PDF text is extracted with PyMuPDF, summarised by a BART model on the Hugging Face Inference API, and given a keyword-based score to help businesses shortlist."
    ],
    features: [
      {
        title: "Student Portal",
        description: "Feed of internship openings tagged by study program, one-click applications, profile editing and CV upload, with application status shown on the profile card."
      },
      {
        title: "Business (UMKM) Dashboard",
        description: "Register, submit a proposal for campus approval, post openings with application and internship dates, and accept or reject each applicant."
      },
      {
        title: "Campus Admin Panel",
        description: "Approve or reject businesses after reading their proposals, and track pending, accepted and rejected counts."
      },
      {
        title: "Bulk Student Import",
        description: "Add students one by one or import a whole cohort from an Excel sheet, creating their login accounts automatically."
      },
      {
        title: "AI CV Screening",
        description: "Processes every applicant's CV for an opening in one click: PDF text extraction, BART summarisation, and a 0-10 relevance score."
      }
    ],
    gallery: [
      {
        src: "/images/products/magerpol-mahasiswa.png",
        caption: "Student dashboard with profile card and the feed of internship openings",
        tag: "Student Portal"
      },
      {
        src: "/images/products/magerpol-cv-ai.png",
        caption: "Applicant review for an opening, with one-click AI CV processing",
        tag: "AI CV Screening"
      },
      {
        src: "/images/products/magerpol-umkm.png",
        caption: "Business dashboard listing its openings and their status",
        tag: "UMKM Dashboard"
      },
      {
        src: "/images/products/magerpol-kampus.png",
        caption: "Campus panel for approving businesses and reading their proposals",
        tag: "Campus Admin"
      }
    ],
    techStack: [
      "Python",
      "Django",
      "SQLite",
      "PyMuPDF",
      "Hugging Face (BART)",
      "openpyxl",
      "Bootstrap",
      "JavaScript"
    ],
    status: "Hackathon Project"
  },
  {
    slug: "campusconnect",
    name: "CampusConnect",
    tagline: "Student portfolios and internship matching that any campus can join",
    category: "Campus platform",
    role: "Fullstack Developer",
    timeline: "2024",
    badge: "Hackathon, 3rd place",
    summary:
      "Won 3rd place at the KMIPN VI national hackathon (Kompetisi Mahasiswa Informatika Politeknik Nasional). CampusConnect links students, campuses and industry for internships, like MagerPOL, but it isn't tied to one school: any campus can create an account and bring its own students.",
    overview: [
      "Built for the KMIPN VI national hackathon in 2024, where it placed 3rd.",
      "Each campus signs up for its own account and manages its own students, instead of the platform being built around a single school.",
      "Students keep a project portfolio that companies can browse, and the platform matches them with industry internship openings."
    ],
    features: [
      {
        title: "Open to Any Campus",
        description: "Campuses register their own accounts and manage their own students on one shared platform."
      },
      {
        title: "Student Project Portfolios",
        description: "Students showcase their projects so companies can see their work, not just a CV."
      },
      {
        title: "Internship Matching",
        description: "Connects students with industry internship openings across campuses."
      }
    ],
    gallery: [
      {
        src: "/images/products/campusconnect-cover.png",
        caption: "CampusConnect, 3rd place at the KMIPN VI national hackathon (screenshots to be added)",
        tag: "KMIPN VI"
      }
    ],
    techStack: ["Web Platform"],
    status: "Hackathon project, 3rd place"
  },
  {
    slug: "piggypoggo",
    name: "PiggyPoggo Farm & POS System",
    tagline: "Livestock management, herd monitoring & integrated POS",
    category: "Agri-Tech & POS",
    role: "Fullstack Developer",
    timeline: "2025",
    badge: "Web & POS",
    summary:
      "Farm operations platform combining livestock lifecycle tracking with an integrated point-of-sale system for on-site sales and delivery invoicing.",
    overview: [
      "Combines animal lifecycle tracking with point-of-sale checkout for on-site livestock sales and invoicing.",
      "Calculates dynamic animal age from birth dates, tracks periodic weight gain, and monitors pen capacity limits.",
      "Integrates an AI-assisted symptom checker to suggest preliminary first-aid steps based on observed symptoms."
    ],
    features: [
      {
        title: "Herd & Pen Monitoring",
        description: "Monitors animal count and total weight per pen against maximum capacity thresholds."
      },
      {
        title: "Livestock Profiles & Age Tracking",
        description: "Dynamic age calculation, periodic weight tracking, and medical history logs."
      },
      {
        title: "AI Symptom Assistant",
        description: "AI integration for rapid preliminary checks based on reported physical symptoms."
      },
      {
        title: "POS & Invoice Generation",
        description: "Handles sales transactions, discounts, shipping addresses, and receipt printing."
      }
    ],
    gallery: [
      {
        src: "/images/products/piggypoggo-dashboard.png",
        caption: "Farm dashboard with herd stats, revenue, and daily tasks",
        tag: "Dashboard"
      },
      {
        src: "/images/products/piggypoggo-kandang.png",
        caption: "Pen capacity management and livestock distribution",
        tag: "Pens"
      },
      {
        src: "/images/products/piggypoggo-babi.png",
        caption: "Livestock records and AI symptom assistant",
        tag: "Herd Tracking"
      },
      {
        src: "/images/products/piggypoggo-transaksi.png",
        caption: "POS checkout and transaction receipt logs",
        tag: "POS & Receipts"
      },
      {
        src: "/images/products/piggypoggo-login.png",
        caption: "Authentication screen with custom mascot",
        tag: "Login"
      }
    ],
    techStack: ["Python", "Django", "Llama 3 / Groq", "SQLite", "Chart.js", "Bootstrap", "HTML / CSS"],
    status: "Completed"
  }
];
