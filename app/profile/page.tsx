import { statSync } from "node:fs";
import path from "node:path";
import type { CSSProperties, ReactNode } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Bookmarks, { type Bookmark } from "../components/Bookmarks";
import Leaf from "../components/sketch/Leaf";
import SketchArt from "../components/sketch/SketchArt";
import { Doodle } from "../components/sketch/Doodle";
import { circleMark, underlineMark } from "../lib/scenes";
import { cutPolygon } from "../lib/tear";

export const metadata: Metadata = {
  title: "Welly Setia Rahman | Full-Stack Developer - Profile",
  description:
    "Profile and CV of Welly Setia Rahman (wellyfishy), a full-stack developer in Samarinda with six years of experience building software that replaces paperwork.",
};

type Vars = CSSProperties & Record<`--${string}`, string | number>;

/** the pages of the stack, in order; each gets a bookmark tab once it is reached */
const pages: Bookmark[] = [
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "skills", label: "Skills" },
];

/** both CVs, with their size read when the page is built, so it stays right when a CV is replaced */
const cvs = [
  { file: "CV_Welly_Setia_Rahman_EN.pdf", label: "English" },
  { file: "CV_Welly_Setia_Rahman_ID.pdf", label: "Bahasa Indonesia", lang: "id" },
].map((cv) => ({
  ...cv,
  href: `/cv/${cv.file}`,
  kb: Math.round(statSync(path.join(process.cwd(), "public", "cv", cv.file)).size / 1024),
}));

type Job = {
  org: ReactNode;
  /** a short note after the organisation's name */
  note?: string;
  role: string;
  from: string;
  /** "now" for a role that has not ended; omitted for a single year */
  to?: string;
  points: string[];
  tools?: string[];
};

/** in the order and words of the CV (cv-en.md) */
const experience: Job[] = [
  {
    org: <Link href="/products#ambrilindo">Ambrilindo</Link>,
    note: "ambrilindo.com",
    role: "Co-Founder & Lead Software Engineer",
    from: "2020",
    to: "now",
    points: [
      "Lead development of the three Ambrilindo products: Arena Desktop, the ambrilindo.com portal, and Ambrilindo VR.",
      "Rebuilt the Django venue server as a Rust desktop app in 2026, so a venue laptop now sets up from a single Windows installer without Python.",
      "Run the system on match days at events such as O2SN Kaltim 2025, Piala Pangdam VI/Mulawarman 2025, and PORPROV VIII Kaltim 2026, including Linux server deployment and monitoring.",
    ],
    tools: ["Rust", "Tauri", "SvelteKit", "egui", "Django", "Redis", "Docker", "Linux"],
  },
  {
    org: "Freelance",
    role: "Full-Stack Developer",
    from: "2020",
    to: "now",
    points: [
      "Build web applications for clients in Python (Django, FastAPI) and PHP (Laravel), from requirements and Figma mockups to deployment with Docker and Nginx.",
      "Design REST APIs, tune PostgreSQL and MySQL queries, and add Redis caching where responses are slow.",
    ],
    tools: ["Django", "FastAPI", "Laravel", "PostgreSQL", "MySQL", "Redis", "Docker", "Nginx"],
  },
  {
    org: "FORKI Kalimantan Timur",
    note: "East Kalimantan Karate Federation",
    role: "Tournament Committee Member",
    from: "2025",
    to: "now",
    points: [
      "Run the scoring table and check athlete data at official regional karate championships.",
      "Replaced paper score sheets with a digital system, so results are tallied faster and with fewer recording errors.",
    ],
  },
  {
    org: (
      <a href="https://umkt.ac.id" target="_blank" rel="noopener noreferrer">
        Universitas Muhammadiyah Kalimantan Timur
        <span className="visually-hidden"> (opens in a new tab)</span>
      </a>
    ),
    note: "UMKT",
    role: "Junior Developer (Intern)",
    from: "2022",
    points: ["Built a helpdesk application in Django for the university and helped maintain and test other internal campus apps."],
    tools: ["Django"],
  },
];

/** as in the CV's Technical Skills */
const skills = [
  { label: "Programming languages", items: ["Python", "JavaScript", "TypeScript", "PHP", "SQL", "Rust", "HTML", "CSS"] },
  {
    label: "Frameworks",
    items: ["Django", "FastAPI", "Flask", "Laravel", "React", "Next.js", "Vue.js", "SvelteKit", "Tauri", "egui", "jQuery", "Tailwind CSS"],
  },
  {
    label: "Databases and servers",
    items: ["PostgreSQL", "MySQL", "SQLite", "Redis", "Celery", "Linux (Ubuntu)", "Docker", "Nginx", "Git / GitHub"],
  },
  { label: "Integrations and cloud", items: ["REST APIs", "WebSockets", "AWS S3", "AWS Textract", "WhatsApp API (Fonnte)"] },
  { label: "Office and design", items: ["Microsoft Office (Word, Excel, PowerPoint)", "Google Workspace", "Figma", "Canva"] },
  { label: "Languages", items: ["Indonesian (native)", "English (working proficiency, TOEFL Prediction 513)"] },
];

function DownloadIcon() {
  return (
    <svg className="cv__icon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
      <path d="M12 3.5v11.5M7 10.5l5 5 5-5M4.5 16.5v3h15v-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function ProfilePage() {
  return (
    <>
      <Bookmarks items={pages} />

      <div className="leaves">
        {/* ---------- about ---------- */}
        <Leaf id="about" index={0} seed={19}>
          <section className="me" aria-labelledby="profile-title">
            <div className="container">
              <div className="page-tools">
                <p className="eyebrow eyebrow-row">
                  <Doodle kind="loop" seed={512} />
                  Profile
                </p>
              </div>

              <div className="me__grid">
                <div className="me__photo">
                  <span className="tape tape--t" aria-hidden="true" />
                  <figure className="clipping" style={{ "--cut": cutPolygon(23) } as Vars}>
                    <Image
                      className="clipping__img"
                      src="/images/welly.webp"
                      alt="Portrait of Welly Setia Rahman"
                      width={848}
                      height={1090}
                      sizes="(max-width: 60rem) 70vw, 420px"
                      preload
                    />
                    <figcaption className="clipping__caption">
                      <strong>Welly Setia Rahman</strong>, full-stack developer, Samarinda.
                    </figcaption>
                  </figure>
                </div>

                <div className="me__text">
                  <h1 id="profile-title">
                    Welly Setia{" "}
                    <em>
                      Rahman
                      <SketchArt sketch={underlineMark(83)} className="me__underline" mode="load" pace={0.35} preserveAspectRatio="none" />
                    </em>
                  </h1>
                  <p className="lead">Full-stack developer in Samarinda, East Kalimantan, known online as wellyfishy.</p>
                  <p className="me__bio">
                    I’ve spent six years building software that replaces paperwork, from tournament registration and scoring
                    to port and shipping documents. I co-founded{" "}
                    <Link href="/products#ambrilindo" className="text-link">
                      Ambrilindo
                    </Link>
                    , whose tournament system has run more than 20 karate championships, including PORPROV VIII Kaltim 2026;
                    the largest had more than 700 athletes. I usually take a project from the first database table to the
                    Linux server it runs on.
                  </p>

                  <div className="cv">
                    <p className="hand cv__note">Take a copy of my CV</p>
                    <ul className="cv__list">
                      {cvs.map((cv) => (
                        <li key={cv.file}>
                          <a href={cv.href} download type="application/pdf" hrefLang={cv.lang} className="btn btn--accent cv__btn">
                            <DownloadIcon />
                            <span className="cv__text">
                              <span>
                                CV in <span lang={cv.lang}>{cv.label}</span>
                              </span>
                              <span className="cv__size">PDF, {cv.kb} KB</span>
                            </span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <ul className="me__links" aria-label="Contact">
                    <li>
                      <a href="mailto:wellysetiarahman2806@gmail.com" className="btn btn--secondary">
                        Send email
                      </a>
                    </li>
                    <li>
                      <a href="https://github.com/wellyfishy" target="_blank" rel="noopener noreferrer" className="btn btn--secondary">
                        GitHub<span className="visually-hidden"> (opens in a new tab)</span>
                      </a>
                    </li>
                    <li>
                      <a
                        href="https://www.linkedin.com/in/welly-rahman-72a789267"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn--secondary"
                      >
                        LinkedIn<span className="visually-hidden"> (opens in a new tab)</span>
                      </a>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </section>
        </Leaf>

        {/* ---------- experience ---------- */}
        <Leaf id="experience" index={1} seed={47}>
          <section className="cv-page" aria-labelledby="experience-title">
            <div className="container">
              <header className="cv-page__head">
                <h2 id="experience-title" className="reveal">
                  Work <em>experience</em>
                </h2>
                <p className="lead">The three roles I still hold, then my 2022 internship.</p>
              </header>

              <ol className="jobs">
                {experience.map((job, i) => (
                  <li key={job.role} className="job" style={{ "--k": i } as Vars}>
                    <p className="job__when">
                      <span className="num">{job.from}</span>
                      {job.to && (
                        <>
                          <span className="job__dash" aria-hidden="true">
                            –
                          </span>
                          <span className="visually-hidden"> to </span>
                          <span className={job.to === "now" ? "job__now" : "num"}>{job.to}</span>
                        </>
                      )}
                    </p>
                    <article className="job__card">
                      <header className="job__head">
                        <h3 className="job__org">{job.org}</h3>
                        {job.note && <p className="job__note">{job.note}</p>}
                        <p className="job__role">{job.role}</p>
                      </header>
                      <ul className="job__points">
                        {job.points.map((pt) => (
                          <li key={pt}>{pt}</li>
                        ))}
                      </ul>
                      {job.tools && (
                        <ul className="job__tools" aria-label="Tools">
                          {job.tools.map((t) => (
                            <li key={t}>{t}</li>
                          ))}
                        </ul>
                      )}
                    </article>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        </Leaf>

        {/* ---------- education and honors ---------- */}
        <Leaf id="education" index={2} seed={83}>
          <section className="cv-page" aria-labelledby="education-title">
            <div className="container">
              <header className="cv-page__head">
                <h2 id="education-title" className="reveal">
                  Education <em>&amp; honors</em>
                </h2>
              </header>

              <div className="edu">
                <article className="edu__school">
                  <p className="eyebrow">August 2023 to October 2026</p>
                  <h3 className="edu__name">Politeknik Negeri Samarinda</h3>
                  <p className="edu__degree">Associate Degree (D3) in Informatics Engineering</p>

                  <p className="edu__gpa">
                    <span className="edu__score num">
                      3.87
                      <SketchArt sketch={circleMark(457)} className="edu__ring" preserveAspectRatio="none" />
                    </span>
                    <span className="edu__out">GPA, out of 4.00</span>
                  </p>

                  <div className="edu__project">
                    <p className="edu__label">Final project</p>
                    <p className="edu__title" lang="id">
                      <cite>Digitalisasi Proses Operasional di PT Atika Jaya Samudera Samarinda Melalui Integrasi Sistem Informasi</cite>
                    </p>
                    <p>
                      The AJS Operations System, with TF-IDF document classification and typo-tolerant search.{" "}
                      <Link href="/products/ajs" className="text-link">
                        See the project
                      </Link>
                    </p>
                  </div>
                </article>

                <div className="honors">
                  <h3 className="honors__title">Honors</h3>
                  <ol className="honors__list">
                    <li className="honor">
                      <Doodle kind="trophy" seed={611} className="honor__doodle" />
                      <p className="honor__year num">2024</p>
                      <h4 className="honor__name">3rd Place, KMIPN VI</h4>
                      <p>
                        National Polytechnic Informatics Student Competition, Digital Service Innovation category, with{" "}
                        <Link href="/products/campusconnect" className="text-link">
                          CampusConnect
                        </Link>
                        .
                      </p>
                    </li>
                    <li className="honor">
                      <Doodle kind="medal" seed={613} className="honor__doodle" />
                      <p className="honor__year num">2025/2026</p>
                      <h4 className="honor__name">Outstanding Student</h4>
                      <p>
                        <span lang="id">Mahasiswa Berprestasi</span> (PILMAPRES), selected at polytechnic level.
                      </p>
                    </li>
                  </ol>
                </div>
              </div>
            </div>
          </section>
        </Leaf>

        {/* ---------- skills ---------- */}
        <Leaf id="skills" index={3} seed={109}>
          <section className="cv-page cv-page--last" aria-labelledby="skills-title">
            <div className="container">
              <header className="cv-page__head">
                <h2 id="skills-title" className="reveal">
                  Technical <em>skills</em>
                </h2>
              </header>

              <dl className="skills">
                {skills.map((row) => (
                  <div key={row.label} className="skills__row">
                    <dt>{row.label}</dt>
                    <dd>
                      <ul className="tech__list">
                        {row.items.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        </Leaf>
      </div>
    </>
  );
}
