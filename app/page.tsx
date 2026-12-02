import type { CSSProperties } from "react";
import Link from "next/link";
import Image from "next/image";
import { products } from "./data/products";
import { cutouts } from "./data/cutouts";
import SystemMap from "./components/SystemMap";
import Bookmarks, { type Bookmark } from "./components/Bookmarks";
import SketchArt from "./components/sketch/SketchArt";
import Taped from "./components/sketch/Taped";
import Leaf from "./components/sketch/Leaf";
import { Doodle } from "./components/sketch/Doodle";
import { heroArena, underlineMark, pencilLine, pencilNib, projectDoodle, scissors } from "./lib/scenes";

type Vars = CSSProperties & Record<`--${string}`, string | number>;

/** the pages of the stack, in order; each gets a bookmark tab once it is reached */
const pages: Bookmark[] = [
  { id: "hello", label: "Hello" },
  { id: "paper", label: "Paper" },
  { id: "magnum-opus", label: "Magnum opus" },
  { id: "projects", label: "Projects" },
  { id: "field", label: "In the field" },
];

/** card widths on the six-column pinboard */
const span: Record<string, number> = {
  ambrilindo: 4,
  "ambrilindo-vr": 2,
  "ambrilindo-web": 2,
  ajs: 2,
  magerpol: 2,
  campusconnect: 3,
  piggypoggo: 3,
};

const prints = [
  {
    src: "/images/products/ambrilindo-bracket.png",
    alt: "A kumite bracket with match results and the winners, in Arena Desktop",
    caption: "Brackets, scored and closed.",
    tilt: -1.4,
  },
  {
    src: "/images/products/ambrilindo-schedule.png",
    alt: "A multi-day schedule across sessions and tatami, in Arena Desktop",
    caption: "Schedules, every category on a tatami.",
    tilt: 1.6,
  },
  {
    src: "/images/products/ambrilindo-medals.png",
    alt: "A medal tally by club, in Arena Desktop",
    caption: "Medal tallies, club by club.",
    tilt: -0.8,
  },
];

export default function Home() {
  return (
    <>
      <Bookmarks items={pages} />

      <div className="leaves">
        {/* ---------- hello ---------- */}
        <Leaf id="hello" index={0} seed={11}>
          <section className="hero" aria-labelledby="hero-title">
            <div className="container hero__grid">
              <div className="hero__text">
                <p className="hand hero__hand">Hi, I’m Welly</p>
                <h1 id="hero-title">
                  A brief story,{" "}
                  <em>
                    in sketches
                    <SketchArt sketch={underlineMark(41)} className="hero__underline" mode="load" pace={0.35} preserveAspectRatio="none" />
                  </em>
                </h1>
                <p className="lead">
                  Fullstack developer and co-founder of Ambrilindo, based in Samarinda. Turn the pages to see what I
                  build.
                </p>
              </div>
              <div className="hero__art">
                <SketchArt
                  sketch={heroArena()}
                  mode="load"
                  label="A pen sketch of a karate venue: the tournament app on a laptop, a scoreboard for each tatami, a replay camera on a tripod and the jury tablets."
                />
              </div>
            </div>
            <Doodle kind="loop" seed={318} className="gutter-doodle gutter-doodle--hero" />
          </section>
        </Leaf>

        {/* ---------- from paper to software ---------- */}
        <Leaf id="paper" index={1} seed={23}>
          <section className="sec press" aria-labelledby="press-title">
            <div className="container press__grid">
              <div className="press__text">
                <p className="eyebrow eyebrow-row">
                  <Doodle kind="belt" seed={402} />
                  From paper to software
                </p>
                <h2 id="press-title" className="reveal">
                  Most of the work starts <em>on paper.</em>
                </h2>
                <p className="lead reveal">
                  Registration forms, document checks, score sheets and record books. For six years I have been turning
                  them into software that people use in the field.
                </p>
                <figure className="press__eagle" aria-hidden="true">
                  <span className="tape tape--t" />
                  <Image src="/images/clippings/eagle-ripped.webp" alt="" width={871} height={900} sizes="(max-width: 60rem) 44vw, 300px" unoptimized />
                </figure>
              </div>

              <div className="press__art">
                <SketchArt sketch={scissors()} className="press__scissors" mode="static" />
                <div className="press__layers">
                  <Image
                    className="press__page"
                    src="/images/clippings/welly-page.webp"
                    alt="A newspaper-style clipping headlined Turning paper into software, with a halftone photo of Welly Setia Rahman and three figures: 6 years building software, more than 20 championships run, and 2,000 athletes at one event."
                    width={1025}
                    height={1043}
                    sizes="(max-width: 60rem) 92vw, 640px"
                    unoptimized
                  />
                  <Image className="press__shadow" src="/images/clippings/welly-figure.webp" alt="" width={1025} height={1043} sizes="(max-width: 60rem) 92vw, 640px" unoptimized aria-hidden="true" />
                  <Image className="press__figure" src="/images/clippings/welly-figure.webp" alt="" width={1025} height={1043} sizes="(max-width: 60rem) 92vw, 640px" unoptimized />
                </div>
              </div>
            </div>
            <Doodle kind="flags" seed={300} className="gutter-doodle gutter-doodle--press" />
          </section>
        </Leaf>

        {/* ---------- magnum opus ---------- */}
        <Leaf id="magnum-opus" index={2} seed={37}>
          <SystemMap />
        </Leaf>

        {/* ---------- projects ---------- */}
        <Leaf id="projects" index={3} seed={41}>
          <section className="sec projects" aria-labelledby="projects-title">
            <div className="container">
              <div className="sec__head">
                <div>
                  <p className="eyebrow eyebrow-row">
                    <Doodle kind="loop" seed={366} />
                    Projects
                  </p>
                  <h2 id="projects-title" className="reveal">
                    What I <em>build</em>
                  </h2>
                </div>
                <p className="lead reveal">Venue software, video review, web platforms and document AI.</p>
              </div>

              <ul className="cards">
                {products.map((p, i) => {
                  const cut = cutouts[p.slug];
                  const style: Vars = { "--span": span[p.slug] ?? 2 };
                  return (
                    <li key={p.slug} className="card" style={style}>
                      <div className="card__art">
                        <Taped
                          src={p.gallery[0].src}
                          alt=""
                          tilt={i % 2 ? 1.1 : -1.1}
                          tape={i % 3 === 0 ? "left" : i % 3 === 1 ? "top" : "right"}
                          seed={700 + i * 13}
                          sizes={(span[p.slug] ?? 2) >= 3 ? "(max-width: 60rem) 92vw, 660px" : "(max-width: 60rem) 92vw, 440px"}
                        />
                        {cut ? (
                          <Image
                            className="card__cut"
                            src={cut.src}
                            alt=""
                            width={cut.width}
                            height={cut.height}
                            sizes="(max-width: 60rem) 40vw, 220px"
                            unoptimized
                            style={{ "--cut-tilt": `${cut.tilt}deg` } as Vars}
                          />
                        ) : (
                          <SketchArt sketch={projectDoodle(p.slug)} className="card__doodle" />
                        )}
                      </div>
                      <p className="eyebrow card__category">{p.category}</p>
                      <h3 className="card__name">
                        <Link href={`/products/${p.slug}`}>{p.name}</Link>
                      </h3>
                      <p className="card__line">{p.tagline}</p>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        </Leaf>

        {/* ---------- in the field ---------- */}
        <Leaf id="field" index={4} seed={53}>
          <section className="sec story" aria-labelledby="field-title">
            <div className="container story__grid">
              <div className="story__intro">
                <p className="eyebrow eyebrow-row">
                  <Doodle kind="medal" seed={334} />
                  In the field
                </p>
                <h2 id="field-title" className="reveal">
                  Built in Samarinda, <em>used across East Kalimantan</em>
                </h2>
                <p className="lead reveal">
                  On the provincial tournament committee of FORKI Kalimantan Timur since 2025, running the scoring table
                  and checking athlete data at championships.
                </p>
                <div className="actions reveal">
                  <Link href="/profile" className="btn btn--secondary">
                    Read the profile
                  </Link>
                </div>
              </div>
              <div className="story__shots">
                <SketchArt sketch={pencilLine(77)} className="story__pencil" mode="static" preserveAspectRatio="none" />
                <div className="story__nib" aria-hidden="true">
                  <SketchArt sketch={pencilNib()} mode="static" />
                </div>
                {prints.map((s, i) => (
                  <Taped
                    key={s.src}
                    src={s.src}
                    alt={s.alt}
                    caption={s.caption}
                    tilt={s.tilt}
                    tape={i === 1 ? "top" : i === 2 ? "left" : "both"}
                    seed={613 + i * 29}
                    sizes="(max-width: 60rem) 92vw, 760px"
                    className={`story__shot story__shot--${i + 1}`}
                  />
                ))}
              </div>
            </div>
            <Doodle kind="trophy" seed={351} className="gutter-doodle gutter-doodle--story" />
          </section>
        </Leaf>
      </div>
    </>
  );
}
