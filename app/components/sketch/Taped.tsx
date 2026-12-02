import type { CSSProperties } from "react";
import Image from "next/image";
import SketchArt from "./SketchArt";
import { frameMark } from "../../lib/scenes";

type Props = {
  src: string;
  alt: string;
  caption?: string;
  /** resting rotation in degrees */
  tilt?: number;
  tape?: "both" | "left" | "right" | "top";
  /** draw a pencil frame around the print */
  framed?: boolean;
  seed?: number;
  sizes: string;
  /** settle into place as it scrolls into view */
  settle?: boolean;
  preload?: boolean;
  className?: string;
};

/** A screenshot printed on card, taped to the page, optionally inside a pencil frame. */
export default function Taped({
  src,
  alt,
  caption,
  tilt = -1.2,
  tape = "both",
  framed = true,
  seed = 613,
  sizes,
  settle = true,
  preload = false,
  className,
}: Props) {
  const style = { "--tilt": `${tilt}deg` } as CSSProperties;
  return (
    <figure className={["taped", settle && "taped--settle", className].filter(Boolean).join(" ")} style={style}>
      {framed && <SketchArt sketch={frameMark(seed)} className="taped__frame" preserveAspectRatio="none" />}
      <div className="taped__paper">
        {(tape === "both" || tape === "left") && <span className="tape tape--l" aria-hidden="true" />}
        {(tape === "both" || tape === "right") && <span className="tape tape--r" aria-hidden="true" />}
        {tape === "top" && <span className="tape tape--t" aria-hidden="true" />}
        <div className="taped__shot">
          <Image src={src} alt={alt} fill sizes={sizes} preload={preload} />
        </div>
        {caption && <figcaption className="taped__caption">{caption}</figcaption>}
      </div>
    </figure>
  );
}
