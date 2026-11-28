"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";

export interface IndexItem {
  slug: string;
  name: string;
  category: string;
  year: string;
  src: string;
  caption: string;
}

export default function HeroIndex({ items }: { items: IndexItem[] }) {
  const [active, setActive] = useState(0);
  const current = items[active];

  return (
    <div className="hero__body">
      <ol className="index" id="projects" aria-label="Projects">
        {items.map((item, i) => (
          <li key={item.slug} className={i === 0 ? "index__row index__row--lead" : "index__row"}>
            <Link
              href={`/products/${item.slug}`}
              className="index__link"
              aria-current={i === active ? "true" : undefined}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
            >
              <span className="index__name">{item.name}</span>
              <span className="index__kind">{item.category}</span>
              <span className="index__year num">
                <span className="visually-hidden">Started in </span>
                {item.year}
              </span>
            </Link>
          </li>
        ))}
      </ol>

      <figure className="hero__preview">
        <div className="hero__shot">
          <Image
            key={current.src}
            src={current.src}
            alt={current.caption}
            width={1440}
            height={900}
            sizes="(max-width: 60rem) 100vw, 640px"
            priority
          />
        </div>
        <figcaption>{current.caption}</figcaption>
      </figure>
    </div>
  );
}
