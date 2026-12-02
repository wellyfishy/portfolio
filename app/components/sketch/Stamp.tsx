import type { CSSProperties, ReactNode } from "react";

type Tone = "clay" | "sage" | "ink";

/** live and in-production work is stamped in clay, hackathon builds in sage, the rest in ink */
export function stampTone(status: string): Tone {
  if (/live|active/i.test(status)) return "clay";
  if (/hackathon/i.test(status)) return "sage";
  return "ink";
}

/** A rubber stamp, slightly worn, inked at an angle. The label is real text. */
export default function Stamp({ children, tone = "clay", tilt = -5, className }: { children: ReactNode; tone?: Tone; tilt?: number; className?: string }) {
  return (
    <span className={["stamp", `stamp--${tone}`, className].filter(Boolean).join(" ")} style={{ "--stamp-tilt": `${tilt}deg` } as CSSProperties}>
      {children}
    </span>
  );
}
