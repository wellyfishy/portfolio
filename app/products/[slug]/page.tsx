import { notFound } from "next/navigation";
import Link from "next/link";
import { Metadata } from "next";
import { products } from "../../data/products";
import ProductGalleryViewer from "./ProductGalleryViewer";

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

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

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const product = products.find((p) => p.slug === slug);

  if (!product) {
    notFound();
  }

  const currentIndex = products.findIndex((p) => p.slug === slug);
  const nextProduct = products[(currentIndex + 1) % products.length];

  return (
    <>
      <section className="page project" aria-labelledby="project-title">
        <div className="container">
          <Link href="/products" className="text-link back-link">
            Back to projects
          </Link>

          <div className="page__head">
            <h1 id="project-title">{product.name}</h1>
            <div className="project__aside">
              <p className="lead">{product.tagline}</p>
              {product.liveUrl && (
                <a href={product.liveUrl} target="_blank" rel="noopener noreferrer" className="btn btn--primary">
                  Visit {product.liveUrl.replace("https://", "")}
                </a>
              )}
            </div>
          </div>

          <dl className="facts facts--strip">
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
            <div>
              <dt>Status</dt>
              <dd>{product.status}</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="page-body" aria-label="Screenshots">
        <div className="container">
          <ProductGalleryViewer items={product.gallery} />
        </div>
      </section>

      <section className="project-about" aria-labelledby="about-title">
        <div className="container about">
          <h2 id="about-title">How it works</h2>
          <div className="about__text">
            <p className="lead">{product.summary}</p>
            {product.overview.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
        </div>
      </section>

      <section className="project-features" aria-labelledby="features-title">
        <div className="container">
          <h2 id="features-title">What it does</h2>
          <dl className="rows rows--wide">
            {product.features.map((feat) => (
              <div key={feat.title} className="rows__row">
                <dt>{feat.title}</dt>
                <dd>
                  <p>{feat.description}</p>
                </dd>
              </div>
            ))}
          </dl>

          <div className="stack">
            <h3>Built with</h3>
            <ul className="stack__list">
              {product.techStack.map((tech) => (
                <li key={tech}>{tech}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {nextProduct && (
        <section className="band next" aria-labelledby="next-title">
          <div className="container next__inner">
            <div>
              <h2 id="next-title">{nextProduct.name}</h2>
              <p className="lead">{nextProduct.tagline}</p>
            </div>
            <Link href={`/products/${nextProduct.slug}`} className="btn btn--secondary">
              Next project
            </Link>
          </div>
        </section>
      )}
    </>
  );
}
