"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import Image from "next/image";
import { ProductGalleryItem } from "../../data/products";

type Props = {
  items: ProductGalleryItem[];
  /** the pencil frame around the main print, drawn on the server */
  frame: ReactNode;
  /** the pen circle around the chosen thumbnail, drawn on the server */
  ring: ReactNode;
};

/**
 * The project's screenshots: the chosen one printed large and taped to the page, the rest as small
 * prints underneath. The main print is never cropped; screenshots keep their own proportions.
 */
export default function ProductGalleryViewer({ items, frame, ring }: Props) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const currentItem = items[selectedIndex];

  return (
    <div className="viewer">
      <figure className="viewer__main">
        {frame}
        {/* keyed, so a new print is laid down each time the choice changes */}
        <div key={currentItem.src} className="viewer__paper">
          <span className="tape tape--l" aria-hidden="true" />
          <span className="tape tape--r" aria-hidden="true" />
          <Image
            className="viewer__shot"
            src={currentItem.src}
            alt={currentItem.caption}
            width={1440}
            height={900}
            sizes="(max-width: 60rem) 92vw, 1240px"
            loading={selectedIndex === 0 ? "eager" : undefined}
            fetchPriority={selectedIndex === 0 ? "high" : undefined}
          />
        </div>
        <figcaption className="viewer__caption" aria-live="polite" aria-atomic="true">
          <span className="viewer__text">{currentItem.caption}</span>
          <span className="viewer__count num">
            {selectedIndex + 1} of {items.length}
          </span>
        </figcaption>
      </figure>

      {items.length > 1 && (
        <div className="viewer__thumbs" role="group" aria-label="Choose a screenshot">
          {items.map((item, idx) => {
            const isSelected = idx === selectedIndex;
            return (
              <button
                key={item.src}
                type="button"
                className="viewer__thumb"
                aria-pressed={isSelected}
                onClick={() => setSelectedIndex(idx)}
                style={{ "--tilt": `${idx % 2 ? 1.6 : -1.4}deg` } as CSSProperties}
              >
                <span className="viewer__pic">
                  <Image src={item.src} alt="" fill sizes="240px" />
                </span>
                <span className="viewer__tag">{item.tag}</span>
                {isSelected && ring}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
