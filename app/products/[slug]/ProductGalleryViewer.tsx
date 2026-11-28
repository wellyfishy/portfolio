"use client";

import { useState } from "react";
import Image from "next/image";
import { ProductGalleryItem } from "../../data/products";

export default function ProductGalleryViewer({ items }: { items: ProductGalleryItem[] }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const currentItem = items[selectedIndex];

  return (
    <div className="gallery">
      <figure className="gallery__main">
        <div className="shot">
          <Image
            src={currentItem.src}
            alt={currentItem.caption}
            width={1440}
            height={900}
            sizes="(max-width: 60rem) 100vw, 1312px"
            priority
          />
        </div>
        <figcaption className="gallery__caption">
          <span>{currentItem.caption}</span>
          <span className="num">
            {selectedIndex + 1} of {items.length}
          </span>
        </figcaption>
      </figure>

      {items.length > 1 && (
        <div className="gallery__tabs" role="group" aria-label="Screenshots">
          {items.map((item, idx) => {
            const isSelected = idx === selectedIndex;
            return (
              <button
                key={item.src}
                type="button"
                className="gallery__tab"
                aria-pressed={isSelected}
                onClick={() => setSelectedIndex(idx)}
              >
                <span className="gallery__thumb">
                  <Image src={item.src} alt="" width={1440} height={900} sizes="200px" />
                </span>
                <span className="gallery__tag">{item.tag}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
