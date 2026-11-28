import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { products } from "../data/products";

export const metadata: Metadata = {
  title: "All projects | wellyfishy",
  description: "Software and systems built and deployed for real-world usage.",
};

export default function ProductsPage() {
  return (
    <>
    <section className="page" aria-labelledby="projects-title">
      <div className="container">
        <div className="page__head">
          <h1 id="projects-title">All projects</h1>
          <p className="lead">Software and systems built and deployed for real-world usage.</p>
        </div>
      </div>
    </section>

    <section className="page-body" aria-label="Project list">
      <div className="container">
        <ol className="catalog">
          {products.map((product, i) => (
            <li key={product.slug} className={i === 0 ? "catalog__row catalog__row--lead" : "catalog__row"}>
              <Link href={`/products/${product.slug}`} className="catalog__thumb" tabIndex={-1} aria-hidden="true">
                <Image
                  src={product.gallery[0].src}
                  alt=""
                  width={1440}
                  height={900}
                  sizes="(max-width: 60rem) 100vw, 420px"
                />
              </Link>

              <div className="catalog__body">
                <h2 className="catalog__name">
                  <Link href={`/products/${product.slug}`}>{product.name}</Link>
                </h2>
                <p>{product.tagline}</p>
                <dl className="facts">
                  <div>
                    <dt>Type</dt>
                    <dd>{product.category}</dd>
                  </div>
                  <div>
                    <dt>Role</dt>
                    <dd>{product.role}</dd>
                  </div>
                  <div>
                    <dt>When</dt>
                    <dd>{product.timeline}</dd>
                  </div>
                </dl>
              </div>

              <div className="catalog__actions">
                <Link href={`/products/${product.slug}`} className="btn btn--secondary">
                  Details
                </Link>
                {product.liveUrl && (
                  <a href={product.liveUrl} target="_blank" rel="noopener noreferrer" className="text-link">
                    Live site
                  </a>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
    </>
  );
}
