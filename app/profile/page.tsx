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
      "Built the tournament engine handling on-site operations for 20+ championships (400 to 2,000 athletes each).",
      "Developed live TV scoreboards, referee scoring consoles, and automated bracket generators over an offline LAN stack, then rebuilt the venue app as a native desktop app in Tauri, SvelteKit and Rust.",
      "Engineered Ambrilindo VR in Rust: a 60 FPS multi-camera video review and instant replay VAR system for WKF referee tournament officiating.",
      "Managed match-day Linux server deployments with zero downtime during live tournament finals.",
    ],
    stack: ["Rust", "Tauri", "SvelteKit", "Python", "Django", "WebSockets", "SQLite", "Docker", "Linux"],
  },
  {
    years: "Since 2020",
    role: "Full-Stack Developer",
    org: <>Freelance</>,
    points: [
      "Built custom web applications using Python (Django, FastAPI) and PHP (Laravel).",
      "Designed REST APIs, optimized SQL queries, and implemented Redis caching for low-latency responses.",
      "Handled end-to-end delivery: requirements, Figma UI design, and production Linux deployment with Docker and Nginx.",
    ],
    stack: ["FastAPI", "Laravel", "PostgreSQL", "Redis", "Docker"],
  },
  {
    years: "Since 2025",
    role: "Tournament Committee (Komisi Pertandingan)",
    org: <>Pengprov FORKI Kalimantan Timur</>,
    points: [
      "Appointed to the provincial tournament committee (Pengprov FORKI Kaltim) in recognition of extensive technical and operational contributions to modernizing regional karate championships.",
      "Spearheaded digital scoring adoption and real-time match management across regional and provincial tournaments, transitioning venues away from manual paper tallying.",
      "Supervised scoring table operations, credential verification, and match scheduling for major official championships across East Kalimantan.",
    ],
    stack: ["Sports Technology", "Tournament Operations", "Match Coordination", "FORKI Kaltim"],
  },
  {
    years: "2024",
    role: "Junior Developer (Intern)",
    org: (
      <a href="https://umkt.ac.id" target="_blank" rel="noopener noreferrer" className="text-link">
        Universitas Muhammadiyah Kalimantan Timur (UMKT)
      </a>
    ),
    points: [
      "Developed and maintained university web platforms and academic services using Python and Django.",
      "Built backend models, views, and REST API endpoints integrated with responsive web interfaces.",
      "Collaborated with the university IT team on database query optimizations, bug fixes, and feature enhancements.",
    ],
    stack: ["Python", "Django", "JavaScript", "REST APIs", "Git"],
  },
];

const stack = [
  { label: "Languages", items: ["Rust", "Python", "JavaScript (ES6+)", "PHP", "SQL", "HTML5 / CSS3"] },
  { label: "Frameworks", items: ["Django", "FastAPI", "Next.js", "React", "SvelteKit", "Tauri", "egui / eframe", "Laravel", "Tailwind CSS"] },
  { label: "Infrastructure", items: ["PostgreSQL", "MySQL", "Redis", "Docker", "Linux (Ubuntu)", "Nginx", "Git / GitHub"] },
  { label: "Tools and design", items: ["Figma", "Canva", "REST APIs"] },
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
              Committee (Komisi Pertandingan) at Pengprov FORKI Kalimantan Timur. 6 years of experience building web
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
                  <p className="career__stack">{job.stack.join(", ")}</p>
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
                  Built <em>CampusConnect</em>, a web platform for polytechnic student project portfolios and automated
                  industry internship matchmaking.{" "}
                  <Link href="/products/campusconnect" className="text-link">View project</Link>
                </td>
              </tr>
              <tr>
                <th scope="row">Mahasiswa Berprestasi (PILMAPRES) Honoree</th>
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
