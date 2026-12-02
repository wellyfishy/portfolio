import type { CSSProperties } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Metadata } from "next";
import { products } from "../../data/products";
import { cutouts } from "../../data/cutouts";
import ProductGalleryViewer from "./ProductGalleryViewer";
import SketchArt from "../../components/sketch/SketchArt";
import Stamp, { stampTone } from "../../components/sketch/Stamp";
import { Doodle } from "../../components/sketch/Doodle";
import Bookmarks, { type Bookmark } from "../../components/Bookmarks";
import Leaf from "../../components/sketch/Leaf";
import { backArrow, frameMark, nextArrow, pencilLine, projectDoodle, selectMark } from "../../lib/scenes";

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

type Vars = CSSProperties & Record<`--${string}`, string | number>;

export const instant = false;

export async function generateStaticParams() {
  return products.map((product) => ({
    slug: product.slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = products.find((p) => p.slug === slug);
  if (!product) return {};

  return {
    title: `${product.name} - wellyfishy Portfolio`,
    description: product.summary,
  };
}

/** the project's newsprint cut-out if it has one, otherwise its pen doodle on a little card */
function ProjectArt({ slug, className, eager = false }: { slug: string; className: string; eager?: boolean }) {
  const cut = cutouts[slug];
  if (cut) {
    return (
      <Image
        className={`${className}__cut`}
        src={cut.src}
        alt=""
        width={cut.width}
        height={cut.height}
        sizes="(max-width: 60rem) 50vw, 360px"
        loading={eager ? "eager" : undefined}
        unoptimized
        style={{ "--cut-tilt": `${cut.tilt}deg` } as Vars}
      />
    );
  }
  return (
    <span className={`${className}__card`}>
      <SketchArt sketch={projectDoodle(slug)} mode={eager ? "load" : "scroll"} pace={0.12} />
    </span>
  );
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const product = products.find((p) => p.slug === slug);

  if (!product) {
    notFound();
  }

  const seed = [...product.slug].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9000, 17) + 100;
  const currentIndex = products.findIndex((p) => p.slug === slug);
  const nextProduct = products[(currentIndex + 1) % products.length];
  const host = product.liveUrl?.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  const hasNext = !!nextProduct && nextProduct.slug !== product.slug;

  /** the pages of the stack, in order; each gets a bookmark tab once it is reached */
  const pages: Bookmark[] = [
    { id: "overview", label: "Overview" },
    { id: "screenshots", label: "Screenshots" },
    { id: "how", label: "How it works" },
    { id: "what", label: "What it does" },
    ...(hasNext ? [{ id: "next", label: "Next up" }] : []),
  ];

  return (
    <>
      {/* keyed, so moving to the next project starts its tabs and pins afresh */}
      <Bookmarks key={product.slug} items={pages} />

      <div className="leaves">
        <Leaf id="overview" index={0} seed={seed}>
          <section className="proj-head" aria-labelledby={`proj-${product.slug}-title`}>
            <div className="container">
              <div className="page-tools">
                <Link href="/products" className="back-link">
                  <SketchArt sketch={backArrow(61)} className="back-link__arrow" mode="static" />
                  All projects
                </Link>
              </div>

              <div className="proj-head__grid">
                <div className="proj-head__text">
                  <p className="eyebrow eyebrow-row">
                    <Doodle kind="loop" seed={seed} />
                    {product.category}
                  </p>
                  <h1 id={`proj-${product.slug}-title`}>{product.name}</h1>
                  <p className="lead">{product.tagline}</p>
                  <div className="proj-head__actions">
                    <Stamp tone={stampTone(product.status)} tilt={-6} className="proj-head__stamp">
                      <span className="visually-hidden">Status: </span>
                      {product.status}
                    </Stamp>
                    {product.liveUrl && (
                      <a href={product.liveUrl} target="_blank" rel="noopener noreferrer" className="btn btn--primary">
                        Visit {host}
                        <span className="visually-hidden"> (opens in a new tab)</span>
                      </a>
                    )}
                  </div>
                </div>
                <div className="proj-head__art" aria-hidden="true">
                  <ProjectArt slug={product.slug} className="proj-head" eager />
                </div>
              </div>

              <dl className="proj-card">
                <div>
                  <dt>Role</dt>
                  <dd>{product.role}</dd>
                </div>
                <div>
                  <dt>When</dt>
                  <dd>{product.timeline}</dd>
                </div>
                <div>
                  <dt>Platform</dt>
                  <dd>{product.badge}</dd>
                </div>
              </dl>
            </div>
          </section>
        </Leaf>

        <Leaf id="screenshots" index={1} seed={seed + 21}>
          <section className="proj-shots" aria-label="Screenshots">
            <div className="container">
              <ProductGalleryViewer
                items={product.gallery}
                frame={<SketchArt sketch={frameMark(seed + 3)} className="viewer__frame" preserveAspectRatio="none" mode="static" />}
                ring={<SketchArt sketch={selectMark(seed + 5)} className="viewer__ring" preserveAspectRatio="none" mode="load" pace={0} />}
              />
            </div>
          </section>
        </Leaf>

        <Leaf id="how" index={2} seed={seed + 22}>
          <section className="proj-about" aria-labelledby={`proj-${product.slug}-about`}>
            <div className="container proj-about__grid">
              <div className="proj-about__head">
                <h2 id={`proj-${product.slug}-about`} className="reveal">
                  How it <em>works</em>
                </h2>
                <Doodle kind="stopwatch" seed={seed + 7} className="proj-about__doodle" />
              </div>
              <div className="proj-about__text">
                <SketchArt sketch={pencilLine(seed + 9)} className="proj-about__pencil" preserveAspectRatio="none" />
                <p className="lead">{product.summary}</p>
                {product.overview.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </div>
          </section>
        </Leaf>

        <Leaf id="what" index={3} seed={seed + 23}>
          <section className="proj-features" aria-labelledby={`proj-${product.slug}-features`}>
            <div className="container">
              <h2 id={`proj-${product.slug}-features`} className="reveal">
                What it <em>does</em>
              </h2>
              <ol className="feats">
                {product.features.map((feat, i) => (
                  <li key={feat.title} className="feat" style={{ "--k": i } as Vars}>
                    <span className="feat__num" aria-hidden="true">
                      {i + 1}
                    </span>
                    <h3 className="feat__title">{feat.title}</h3>
                    <p>{feat.description}</p>
                  </li>
                ))}
              </ol>

              <div className="tech">
                <h3 className="tech__title">Built with</h3>
                <ul className="tech__list">
                  {product.techStack.map((tech) => (
                    <li key={tech}>{tech}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        </Leaf>

        {hasNext && (
          <Leaf id="next" index={4} seed={seed + 11} tone="deep">
            <section className="next-up" aria-labelledby={`proj-${product.slug}-next`}>
              <div className="container next-up__inner">
                <div className="next-up__text">
                  <p className="hand next-up__hand">Next up</p>
                  <h2 id={`proj-${product.slug}-next`} className="next-up__name">
                    <Link href={`/products/${nextProduct.slug}`}>{nextProduct.name}</Link>
                  </h2>
                  <p className="lead">{nextProduct.tagline}</p>
                </div>
                <SketchArt sketch={nextArrow(seed + 13)} className="next-up__arrow" />
                <div className="next-up__art" aria-hidden="true">
                  <ProjectArt slug={nextProduct.slug} className="next-up" />
                </div>
              </div>
            </section>
          </Leaf>
        )}
      </div>
    </>
  );
}
