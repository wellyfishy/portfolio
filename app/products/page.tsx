import type { CSSProperties, ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { products } from "../data/products";
import { cutouts } from "../data/cutouts";
import Bookmarks, { type Bookmark } from "../components/Bookmarks";
import Leaf from "../components/sketch/Leaf";
import SketchArt from "../components/sketch/SketchArt";
import Taped from "../components/sketch/Taped";
import Stamp, { stampTone } from "../components/sketch/Stamp";
import { Doodle } from "../components/sketch/Doodle";
import { circleMark, projectDoodle, trailMark, underlineMark, workbench } from "../lib/scenes";

export const metadata: Metadata = {
  title: "All projects | wellyfishy",
  description: "Software and systems built and deployed for real-world usage.",
};

type Vars = CSSProperties & Record<`--${string}`, string | number>;

const tapes = ["left", "top", "right", "both"] as const;

/** the projects come in three groups, one page of the stack each */
const groups: { id: string; label: string; title: ReactNode; lead: string; slugs: string[] }[] = [
  {
    id: "ambrilindo",
    label: "Ambrilindo",
    title: (
      <>
        The <em>Ambrilindo</em> suite
      </>
    ),
    lead: "Three products that run karate tournaments, from online registration to the referees’ video review.",
    slugs: ["ambrilindo", "ambrilindo-vr", "ambrilindo-web"],
  },
  {
    id: "client",
    label: "Client work",
    title: (
      <>
        Built for a <em>client</em>
      </>
    ),
    lead: "Port agency operations for PT Atika Jaya Samudera, which was also my final project at Politeknik Negeri Samarinda.",
    slugs: ["ajs"],
  },
  {
    id: "campus",
    label: "Campus",
    title: (
      <>
        From <em>campus</em>
      </>
    ),
    lead: "A hackathon entry, a prize at a national competition, and a course project.",
    slugs: ["magerpol", "campusconnect", "piggypoggo"],
  },
];

/** the pages of the stack, in order; each gets a bookmark tab once it is reached */
const pages: Bookmark[] = [{ id: "workbench", label: "Workbench" }, ...groups.map(({ id, label }) => ({ id, label }))];

/** one spread: the project's print and cut-out on one side, its card on the other */
function Spread({ i, last }: { i: number; last: boolean }) {
  const p = products[i];
  const cut = cutouts[p.slug];
  const flip = i % 2 === 1;
  const href = `/products/${p.slug}`;
  return (
    <li className={flip ? "work work--flip" : "work"} style={{ "--k": i } as Vars}>
      <div className="work__spread">
        <div className="work__art">
          <Taped
            src={p.gallery[0].src}
            alt=""
            tilt={flip ? 1.3 : -1.3}
            tape={tapes[i % tapes.length]}
            seed={700 + i * 13}
            sizes="(max-width: 60rem) 92vw, 760px"
            preload={i === 0}
          />
          {cut ? (
            <Image
              className="work__cut"
              src={cut.src}
              alt=""
              width={cut.width}
              height={cut.height}
              sizes="(max-width: 60rem) 34vw, 260px"
              loading={i === 0 ? "eager" : undefined}
              unoptimized
              style={{ "--cut-tilt": `${cut.tilt}deg` } as Vars}
            />
          ) : (
            <SketchArt sketch={projectDoodle(p.slug)} className="work__doodle" />
          )}
        </div>

        <div className="work__body">
          <p className="work__num" aria-hidden="true">
            <span>{String(i + 1).padStart(2, "0")}</span>
            <SketchArt sketch={circleMark(801 + i * 7)} className="work__ring" preserveAspectRatio="none" />
          </p>
          <div className="work__meta">
            <p className="eyebrow">{p.category}</p>
            <Stamp tone={stampTone(p.status)} tilt={flip ? 4 : -5} className="work__stamp">
              <span className="visually-hidden">Status: </span>
              {p.status}
            </Stamp>
          </div>
          <h3 className="work__name">
            <Link href={href}>{p.name}</Link>
          </h3>
          <p className="work__line">{p.tagline}</p>
          <dl className="work__facts">
            <div>
              <dt>Role</dt>
              <dd>{p.role}</dd>
            </div>
            <div>
              <dt>When</dt>
              <dd>{p.timeline}</dd>
            </div>
            <div>
              <dt>Platform</dt>
              <dd>{p.badge}</dd>
            </div>
          </dl>
          <div className="work__links">
            <span className="work__go" aria-hidden="true">
              Open the project
            </span>
            {p.liveUrl && (
              <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="text-link work__live">
                Live site
                <span className="visually-hidden">: {p.liveUrl.replace(/^https?:\/\/(www\.)?/, "")} (opens in a new tab)</span>
              </a>
            )}
          </div>
        </div>
      </div>

      {/* the arrow leads on to the next spread on the same page; between pages, the page turn does it */}
      {!last && <SketchArt sketch={trailMark(901 + i * 13, !flip)} className="work__trail" />}
    </li>
  );
}

export default function ProductsPage() {
  return (
    <>
      <Bookmarks items={pages} />

      <div className="leaves">
        <Leaf id="workbench" index={0} seed={37}>
          <section className="works-head" aria-labelledby="projects-title">
            <div className="container">
              <div className="page-tools">
                <p className="eyebrow eyebrow-row">
                  <Doodle kind="loop" seed={366} />
                  Projects
                </p>
              </div>

              <div className="works-head__grid">
                <div className="works-head__text">
                  <h1 id="projects-title">
                    Everything on the{" "}
                    <em>
                      workbench
                      <SketchArt
                        sketch={underlineMark(57)}
                        className="works-head__underline"
                        mode="load"
                        pace={0.35}
                        preserveAspectRatio="none"
                      />
                    </em>
                  </h1>
                  <p className="lead">Software and systems built and deployed for real-world usage.</p>
                  <p className="hand works-head__count">{products.length} projects, and counting</p>
                </div>
                <div className="works-head__art">
                  <SketchArt
                    sketch={workbench()}
                    mode="load"
                    pace={0.14}
                    label="A pen sketch of a desk: a lamp nodding over a laptop with code on the screen, a steaming mug, a pot of pencils and sticky notes pinned to the wall."
                  />
                </div>
              </div>
            </div>
          </section>
        </Leaf>

        {groups.map((group, g) => {
          const items = group.slugs.map((slug) => products.findIndex((p) => p.slug === slug)).filter((i) => i >= 0);
          return (
            <Leaf key={group.id} id={group.id} index={g + 1} seed={73 + g * 41}>
              <section className="works-group" aria-labelledby={`${group.id}-title`}>
                <div className="container">
                  <header className="works-group__head">
                    <h2 id={`${group.id}-title`} className="reveal">
                      {group.title}
                    </h2>
                    <p className="lead">{group.lead}</p>
                  </header>
                  <ol className="works__list" start={items[0] + 1}>
                    {items.map((i, j) => (
                      <Spread key={products[i].slug} i={i} last={j === items.length - 1} />
                    ))}
                  </ol>
                </div>
              </section>
            </Leaf>
          );
        })}
      </div>
    </>
  );
}
