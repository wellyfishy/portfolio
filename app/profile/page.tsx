import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Welly Setia Rahman | Software Engineer - Profile",
  description:
    "Professional profile of Welly Setia Rahman (wellyfishy). Software Engineer with 6 years experience in web platforms, tournament engines, and backend systems.",
};

const experience = [
  {
    years: "Since 2020",
    role: "Co-Founder and Lead Software Engineer",
    org: (
      <>
        <Link href="/products/ambrilindo" className="text-link">Ambrilindo</Link> (ambrilindo.com)
      </>
    ),
    points: [
      "Built the karate tournament management system behind 20+ championships with 400 to 2,000 athletes each, including PORPROV VIII Kaltim 2026, the East Kalimantan provincial games.",
      "Developed the ambrilindo.com portal with Django, Redis, and Docker: contingent and athlete registration with document upload, live brackets, medal rankings, and WhatsApp and email notifications.",
      "Rebuilt the venue app in 2026 as an offline desktop application (Rust, Tauri, SvelteKit): one laptop serves the scoreboards, operator consoles, and judges' tablets over the local network, then syncs results to ambrilindo.com.",
      "Developed Ambrilindo VR, a Rust-based multi-camera instant replay system for referee video review, with synchronized playback across up to 8 cameras.",
      "Handled Linux server deployment and monitoring on match days with zero downtime.",
    ],
    stack: ["Rust", "Tauri", "SvelteKit", "Python", "Django", "WebSockets", "SQLite", "Docker", "Linux"],
  },
  {
    years: "Since 2020",
    role: "Full-Stack Developer",
    org: <>Freelance</>,
    points: [
      "Built web applications to client requirements with Python (Django, FastAPI) and PHP (Laravel), from requirements analysis and interface design in Figma to deployment with Docker and Nginx.",
      "Designed REST APIs, optimized PostgreSQL and MySQL queries, and added Redis caching to shorten response times.",
    ],
    stack: ["FastAPI", "Laravel", "PostgreSQL", "Redis", "Docker"],
  },
  {
    years: "Since 2025",
    role: "Tournament Committee Member (Komisi Pertandingan)",
    org: <>Pengprov FORKI Kalimantan Timur</>,
    points: [
      "Manage the scoring table and athlete data verification at official regional karate championships.",
      "Replaced manual score sheets with a digital system, speeding up result tabulation and reducing recording errors.",
    ],
    stack: ["Sports Technology", "Tournament Operations", "Match Coordination", "FORKI Kaltim"],
  },
  {
    years: "2022",
    role: "Junior Developer (Intern)",
    org: (
      <a href="https://umkt.ac.id" target="_blank" rel="noopener noreferrer" className="text-link">
        Universitas Muhammadiyah Kalimantan Timur (UMKT)
      </a>
    ),
    points: [
      "Helped develop, maintain, and test internal campus applications with the developers and administrative staff.",
    ],
  },
];

const stack = [
  { label: "Languages", items: ["Python", "JavaScript", "TypeScript", "PHP", "SQL", "Rust", "HTML", "CSS"] },
  {
    label: "Frameworks",
    items: ["Django", "FastAPI", "Flask", "Laravel", "React", "Next.js", "Vue.js", "SvelteKit", "Tauri", "egui / eframe", "jQuery", "Tailwind CSS"],
  },
  {
    label: "Databases and servers",
    items: ["PostgreSQL", "MySQL", "SQLite", "Redis", "Celery", "Linux (Ubuntu)", "Docker", "Nginx", "Git / GitHub"],
  },
  { label: "Integrations and cloud", items: ["REST APIs", "WebSockets", "AWS S3", "AWS Textract", "WhatsApp API (Fonnte)"] },
  { label: "Office and design", items: ["Microsoft Office", "Google Workspace", "Figma", "Canva"] },
];

export default function ProfilePage() {
  return (
    <>
      <section className="page profile" aria-labelledby="profile-title">
        <div className="container profile__hero">
          <div className="profile__photo">
            <Image
              src="/images/welly.webp"
              alt="Welly Setia Rahman"
              width={848}
              height={1090}
              sizes="(max-width: 60rem) 60vw, 420px"
              priority
            />
          </div>

          <div className="profile__intro">
            <h1 id="profile-title">Welly Setia Rahman</h1>
            <p className="lead">
              Software engineer and full-stack developer, @wellyfishy, in Samarinda, East Kalimantan, Indonesia.
            </p>
            <p>
              Co-Founder at <Link href="/products/ambrilindo" className="text-link">Ambrilindo</Link> and Tournament
              Committee Member (Komisi Pertandingan) at Pengprov FORKI Kalimantan Timur. 6 years of experience building web
              platforms, offline-first tournament scoring engines, real-time video review systems, and backend services
              with Rust, Python, TypeScript, and Linux.
            </p>
            <div className="actions">
              <a href="mailto:wellysetiarahman2806@gmail.com" className="btn btn--primary">
                Send email
              </a>
              <a href="https://github.com/wellyfishy" target="_blank" rel="noopener noreferrer" className="btn btn--secondary">
                GitHub
              </a>
              <a
                href="https://linkedin.com/in/welly-rahman-72a789267"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--secondary"
              >
                LinkedIn
              </a>
            </div>
            <p>
              One-page CV:{" "}
              <a href="/cv/CV_Welly_Setia_Rahman_EN.pdf" type="application/pdf" className="text-link">
                English&nbsp;(PDF)
              </a>{" "}
              or{" "}
              <a href="/cv/CV_Welly_Setia_Rahman_ID.pdf" type="application/pdf" hrefLang="id" className="text-link">
                <span lang="id">Bahasa&nbsp;Indonesia</span>&nbsp;(PDF)
              </a>
            </p>
          </div>
        </div>
      </section>

      <section className="profile-section" aria-labelledby="experience-title">
        <div className="container">
          <h2 id="experience-title">Experience</h2>
          <ol className="career">
            {experience.map((job) => (
              <li key={job.role} className="career__row">
                <p className="career__years num">{job.years}</p>
                <div className="career__body">
                  <h3>{job.role}</h3>
                  <p className="career__org">{job.org}</p>
                  <ul className="career__points">
                    {job.points.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                  {job.stack && <p className="career__stack">{job.stack.join(", ")}</p>}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="band profile-section" aria-labelledby="education-title">
        <div className="container">
          <h2 id="education-title">Education and honours</h2>
          <table className="sheet sheet--wide">
            <thead>
              <tr>
                <th scope="col">Honour</th>
                <th scope="col">Detail</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">
                  Politeknik Negeri Samarinda
                  <span className="sheet__sub">Associate Degree (D3) in Informatics Engineering</span>
                  <span className="sheet__sub num">GPA 3.87 / 4.00, 2023 to 2026</span>
                </th>
                <td>
                  Final Project: Built the maritime operations and document AI system for PT Atika Jaya Samudera (AJS)
                  with AWS Textract OCR and TF-IDF classification.{" "}
                  <Link href="/products/ajs" className="text-link">View project</Link>
                </td>
              </tr>
              <tr>
                <th scope="row">3rd Place Winner, National Hackathon (KMIPN VI, 2024)</th>
                <td>
                  Digital Service Innovation category. Built <em>CampusConnect</em>, a student portfolio and internship
                  platform that any campus can join.{" "}
                  <Link href="/products/campusconnect" className="text-link">View project</Link>
                </td>
              </tr>
              <tr>
                <th scope="row">Outstanding Student (Mahasiswa Berprestasi, PILMAPRES), 2025/2026</th>
                <td>
                  Selected as polytechnic-level Outstanding Student based on academic performance (GPA 3.87) and national
                  technology achievements.
                </td>
              </tr>
              <tr>
                <th scope="row">English Proficiency, TOEFL Prediction: 513</th>
                <td>
                  Professional working English proficiency for technical documentation, cross-functional collaboration,
                  and software architecture.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="profile-section" aria-labelledby="stack-title">
        <div className="container">
          <h2 id="stack-title">Technical stack</h2>
          <dl className="rows rows--wide">
            {stack.map((row) => (
              <div key={row.label} className="rows__row">
                <dt>{row.label}</dt>
                <dd>
                  <p>{row.items.join(", ")}</p>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
