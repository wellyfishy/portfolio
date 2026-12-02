import SketchArt from "./SketchArt";
import { marginDoodle, dividerMark, type MarginDoodle } from "../../lib/scenes";

/** A small karate doodle, for the margins and beside section labels. Always decorative. */
export function Doodle({ kind, seed, className }: { kind: MarginDoodle; seed: number; className?: string }) {
  return <SketchArt sketch={marginDoodle(kind, seed)} className={["doodle", className].filter(Boolean).join(" ")} />;
}

/** A hand-drawn rule between sections. */
export function Divider({ seed }: { seed: number }) {
  return (
    <div className="container divider" aria-hidden="true">
      <SketchArt sketch={dividerMark(seed)} preserveAspectRatio="xMidYMid meet" />
    </div>
  );
}
