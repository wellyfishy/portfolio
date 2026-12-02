import type { CSSProperties, ReactNode } from "react";
import { tearPolygon } from "../../lib/tear";

type Vars = CSSProperties & Record<`--${string}`, string | number>;

type Props = {
  /** the anchor the bookmark tab links to */
  id: string;
  /** position in the stack, from 0 */
  index: number;
  seed: number;
  /** "deep" uses the darker paper */
  tone?: "deep";
  children: ReactNode;
};

/**
 * One page of a stack (home, projects, profile). Every page after the first has a torn top edge
 * and overlaps the page before it; Bookmarks pins the pages so each one slides over the last.
 */
export default function Leaf({ id, index, seed, tone, children }: Props) {
  const style: Vars = {
    "--z": index + 1,
    "--tear": index === 0 ? "none" : tearPolygon(seed),
    "--leaf-name": `--leaf-${index}`,
    "--leaf-next": `--leaf-${index + 1}`,
  };
  const className = ["leaf", index === 0 && "leaf--first", tone && `leaf--${tone}`].filter(Boolean).join(" ");
  return (
    <>
      <div id={id} className="leaf-anchor" />
      <div className={className} data-leaf={index} style={style}>
        <div className="leaf__bg" aria-hidden="true">
          <span className="leaf__paper" />
        </div>
        {children}
        <div className="leaf__shade" aria-hidden="true" />
      </div>
    </>
  );
}
