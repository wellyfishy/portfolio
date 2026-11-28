import Link from "next/link";
import Image from "next/image";
import { products } from "./data/products";
import HeroIndex, { type IndexItem } from "./components/HeroIndex";
import SystemMap from "./components/SystemMap";

const indexItems: IndexItem[] = products.map((p) => ({
  slug: p.slug,
  name: p.name,
  category: p.category,
  year: p.timeline.match(/\d{4}/)?.[0] ?? p.timeline,
  src: p.gallery[0].src,
  caption: p.gallery[0].caption,
}));

const builds = [
  {
    title: "Venue software",
    line: "Desktop apps that run a whole event offline, in Rust, Tauri and SvelteKit.",
    links: [{ href: "/products/ambrilindo", label: "Arena Desktop" }],
  },
  {
    title: "Video review",
    line: "Multi-camera replay for referees, built in Rust with egui.",
    links: [{ href: "/products/ambrilindo-vr", label: "Ambrilindo VR" }],
  },
  {
    title: "Web platforms",
    line: "Django sites with live brackets, registration, dashboards and point of sale.",
    links: [
      { href: "/products/ambrilindo-web", label: "Ambrilindo Web Portal" },
      { href: "/products/magerpol", label: "MagerPOL" },
      { href: "/products/campusconnect", label: "CampusConnect" },
      { href: "/products/piggypoggo", label: "PiggyPoggo" },
    ],
  },
  {
    title: "Document AI",
    line: "OCR and document sorting on AWS Textract and scikit-learn.",
    links: [{ href: "/products/ajs", label: "Atika Shipping Agency" }],
  },
];

const events = [
  { name: "PORPROV VIII Kaltim 2026", place: "Kabupaten Paser", dates: "19 to 21 Nov 2026" },
  { name: "Kejuaraan Karate Bushido I, festival", place: "Tenggarong", dates: "7 Nov 2026" },
  { name: "Kejuaraan Karate Bushido I", place: "Samarinda", dates: "2 to 4 Oct 2026" },
];

export default function Home() {
  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="container">
          <div className="hero__head">
            <h1 id="hero-title">Software that runs sports events</h1>
            <div className="hero__aside">
              <p className="lead">Fullstack developer and co-founder of Ambrilindo, in Samarinda.</p>
              <div className="actions">
                <a href="mailto:wellysetiarahman2806@gmail.com" className="btn btn--primary">
                  Email me
                </a>
                <Link href="/products" className="btn btn--secondary">
                  All projects
                </Link>
              </div>
            </div>
          </div>
          <HeroIndex items={indexItems} />
        </div>
      </section>

      <SystemMap />

      <section className="case" aria-labelledby="case-title">
        <div className="container">
          <div className="head-split">
            <h2 id="case-title">A tournament from draw to results</h2>
            <p className="lead">
              Arena Desktop at PORPROV VIII Kaltim 2026: 17 categories, two tatami, three days.{" "}
              <Link href="/products/ambrilindo" className="text-link">
                Open the project
              </Link>
            </p>
          </div>

          <figure className="case__lead">
            <div className="shot">
              <Image
                src="/images/products/ambrilindo-bracket.png"
                alt="Kumite bracket with match results and the winners in Arena Desktop"
                width={1440}
                height={900}
                sizes="(max-width: 60rem) 100vw, 1312px"
              />
            </div>
            <figcaption>The Kumite -50 kg Putri bracket, scored and closed.</figcaption>
          </figure>

          <div className="case__pair">
            <figure>
              <div className="shot">
                <Image
                  src="/images/products/ambrilindo-schedule.png"
                  alt="Three-day schedule across sessions and tatami in Arena Desktop"
                  width={1440}
                  height={900}
                  sizes="(max-width: 60rem) 100vw, 760px"
                />
              </div>
              <figcaption>The three-day schedule, every category placed on a tatami.</figcaption>
            </figure>
            <figure>
              <div className="shot">
                <Image
                  src="/images/products/ambrilindo-medals.png"
                  alt="Medal tally by club in Arena Desktop"
                  width={1440}
                  height={900}
                  sizes="(max-width: 60rem) 100vw, 520px"
                />
              </div>
              <figcaption>The medal tally by club.</figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section className="builds" aria-labelledby="builds-title">
        <div className="container builds__grid">
          <h2 id="builds-title">What I build</h2>
          <dl className="rows">
            {builds.map((b) => (
              <div key={b.title} className="rows__row">
                <dt>{b.title}</dt>
                <dd>
                  <p>{b.line}</p>
                  <ul className="rows__links">
                    {b.links.map((l) => (
                      <li key={l.href}>
                        <Link href={l.href} className="text-link">
                          {l.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="band" aria-labelledby="where-title">
        <div className="container where">
          <div className="where__text">
            <h2 id="where-title">Built in Samarinda, East Kalimantan</h2>
            <p className="lead">
              On the provincial tournament committee of FORKI Kalimantan Timur since 2025.
            </p>
            <Link href="/profile" className="btn btn--secondary">
              Read the profile
            </Link>
          </div>

          <table className="sheet">
            <caption>Recent events run on Ambrilindo</caption>
            <thead>
              <tr>
                <th scope="col">Event</th>
                <th scope="col">Place</th>
                <th scope="col">Dates</th>
              </tr>
            </thead>
            <tbody>
              {events.map((e) => (
                <tr key={e.name}>
                  <th scope="row">{e.name}</th>
                  <td>{e.place}</td>
                  <td className="num">{e.dates}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
