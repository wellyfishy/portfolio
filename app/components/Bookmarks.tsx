"use client";

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { tabTear } from "../lib/tear";
import MotionToggle from "./MotionToggle";

export type Bookmark = { id: string; label: string };

/** each tab tears a little differently; fixed seeds so server and client agree */
const tears = Array.from({ length: 8 }, (_, i) => tabTear(911 + i * 37));

/** strips mounted at once (a hidden page can still be tearing down); the last one out unpins */
let mounted = 0;

/** the stack of pages this strip indexes, and one of its anchors */
const stackOf = (strip: HTMLElement | null) => strip?.nextElementSibling ?? null;
const anchorIn = (stack: Element | null, id: string) => stack?.querySelector<HTMLElement>(`#${CSS.escape(id)}`) ?? null;

/**
 * Index tabs for a stack of pages (home, projects, profile). A tab appears when you reach its page and goes
 * again when you scroll back above it; the tab of the page you are reading is joined to it.
 *
 * It also pins the pages (see Leaf): each page sticks once its end is on screen, so the next one
 * slides over it. Pinning is skipped for reduced motion, where the pages simply scroll.
 * A page that is fully covered gets .is-under (its idle loops pause), and keyboard focus that lands
 * on a covered page scrolls that page back out, so the focused element is never hidden.
 *
 * The strip ends with the switch that pauses every looping animation (see MotionToggle).
 *
 * The router keeps the page you came from in the document, hidden, and project pages share their
 * anchor ids. So the strip only ever looks at its own stack: the .leaves element right after it.
 */
export default function Bookmarks({ items }: { items: Bookmark[] }) {
  const [current, setCurrent] = useState(0);
  const strip = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const stack = stackOf(strip.current);
    const leaves = stack ? Array.from(stack.querySelectorAll<HTMLElement>(":scope > [data-leaf]")) : [];
    const anchors = items.map((item) => anchorIn(stack, item.id));
    mounted += 1;
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    let frame = 0;
    let head = 0;

    const pin = () => {
      const on = motion.matches;
      root.classList.toggle("leaves-on", on);
      head = (document.querySelector<HTMLElement>(".nav")?.offsetHeight ?? 0) + (strip.current?.offsetHeight ?? 0);
      if (!on) {
        leaves.forEach((leaf) => leaf.classList.remove("is-under"));
        return;
      }
      const vh = root.clientHeight;
      // a short page pins under the header; a tall one pins once its bottom reaches the screen's bottom
      for (const leaf of leaves) leaf.style.setProperty("--pin", `${Math.min(head, vh - leaf.offsetHeight)}px`);
    };

    const track = () => {
      frame = 0;
      const line = root.clientHeight * 0.5;
      let index = 0;
      anchors.forEach((anchor, i) => {
        if (anchor && anchor.getBoundingClientRect().top < line) index = i;
      });
      setCurrent(index);
      if (!root.classList.contains("leaves-on")) return;
      // a page is fully covered once the next page's top edge has passed under the header
      leaves.forEach((leaf, i) => {
        const next = anchors[i + 1];
        leaf.classList.toggle("is-under", !!next && next.getBoundingClientRect().top <= head);
      });
    };

    const onFocus = (event: FocusEvent) => {
      const el = event.target;
      if (!(el instanceof HTMLElement) || !root.classList.contains("leaves-on")) return;
      const leaf = el.closest<HTMLElement>("[data-leaf]");
      const anchor = leaf && leaves.includes(leaf) ? anchors[Number(leaf.dataset.leaf)] : null;
      if (!leaf || !anchor) return;
      // after the browser's own scroll-into-view, check whether another page sits on top of it
      requestAnimationFrame(() => {
        const vh = root.clientHeight;
        const box = el.getBoundingClientRect();
        const x = Math.min(Math.max(box.left + box.width / 2, 0), root.clientWidth - 1);
        const y = box.top + box.height / 2;
        const hit = y > head && y < vh ? document.elementFromPoint(x, y) : null;
        if (hit && leaf.contains(hit)) return;
        // scroll to where the page is in the flow, before it pins: its top under the header,
        // or lower if the focused element would still be below the screen
        const anchorTop = anchor.getBoundingClientRect().top + window.scrollY;
        const bottom = anchorTop + parseFloat(getComputedStyle(leaf).marginTop) + (box.bottom - leaf.getBoundingClientRect().top);
        let top = anchorTop - head - 12;
        if (bottom > top + vh - 24) top = bottom - vh + 24;
        window.scrollTo({ top, behavior: "instant" });
      });
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(track);
    };

    const sizes = new ResizeObserver(() => {
      pin();
      onScroll();
    });
    leaves.forEach((leaf) => sizes.observe(leaf));
    window.addEventListener("resize", pin);
    window.addEventListener("scroll", onScroll, { passive: true });
    motion.addEventListener("change", pin);
    document.addEventListener("focusin", onFocus);
    pin();
    track();

    return () => {
      sizes.disconnect();
      window.removeEventListener("resize", pin);
      window.removeEventListener("scroll", onScroll);
      motion.removeEventListener("change", pin);
      document.removeEventListener("focusin", onFocus);
      cancelAnimationFrame(frame);
      mounted -= 1;
      if (!mounted) root.classList.remove("leaves-on");
      leaves.forEach((leaf) => leaf.classList.remove("is-under"));
    };
  }, [items]);

  /** a tab scrolls to its page in this stack, not to a hidden page's anchor with the same id */
  const go = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const anchor = anchorIn(stackOf(strip.current), id);
    if (!anchor) return;
    event.preventDefault();
    anchor.scrollIntoView({ block: "start" });
    history.pushState(history.state, "", `#${id}`);
  };

  return (
    <div ref={strip} className="bookmarks">
      <div className="container bookmarks__inner">
        <nav className="bookmarks__nav" aria-label="Pages">
          <ol className="bookmarks__tabs">
            {items.slice(0, current + 1).map((item, i) => (
              <li
                key={item.id}
                className={i === current ? "bookmarks__tab is-current" : "bookmarks__tab"}
                style={{ "--k": i, "--tear": tears[i % tears.length] } as CSSProperties}
              >
                <a href={`#${item.id}`} onClick={(event) => go(event, item.id)} aria-current={i === current ? "location" : undefined}>
                  <span className="bookmarks__num" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span className="bookmarks__label">{item.label}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <MotionToggle className="motion-toggle--strip" />
      </div>
    </div>
  );
}
