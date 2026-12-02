"use client";

import { useEffect, useSyncExternalStore } from "react";

/* ---------- the "pause motion" switch, kept in localStorage and shared by every page ---------- */

const PAUSE_KEY = "motion-paused";
const listeners = new Set<() => void>();
let remembered = false;

function readPaused() {
  try {
    const stored = localStorage.getItem(PAUSE_KEY);
    return stored === null ? remembered : stored === "1";
  } catch {
    return remembered;
  }
}

function writePaused(paused: boolean) {
  remembered = paused;
  try {
    localStorage.setItem(PAUSE_KEY, paused ? "1" : "0");
  } catch {}
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export function useMotionPaused() {
  return useSyncExternalStore(subscribe, readPaused, () => false);
}

/**
 * Puts .motion-paused on <html> while the switch is on; the stylesheets pause every loop under it.
 * Mounted once, in the nav, so the class survives moving between pages.
 */
export function useMotionPausedClass() {
  const paused = useMotionPaused();
  useEffect(() => {
    document.documentElement.classList.toggle("motion-paused", paused);
  }, [paused]);
}

function PauseIcon({ paused }: { paused: boolean }) {
  return (
    <svg viewBox="0 0 20 20" className="motion-toggle__icon" aria-hidden="true" focusable="false">
      {paused ? (
        <path d="M6.2 4.3C9.4 6.2 12.5 8.1 15.5 10.1C12.4 12 9.3 13.9 6.1 15.8C6.4 12 6 8.1 6.2 4.3Z" />
      ) : (
        <>
          <path d="M6.3 4.4C6.1 8.1 6.5 11.9 6.2 15.6" />
          <path d="M13.7 4.2C13.9 8 13.5 11.8 13.8 15.7" />
        </>
      )}
    </svg>
  );
}

/** The switch that pauses every looping animation. Hidden with reduced motion, where nothing loops. */
export default function MotionToggle({ className }: { className?: string }) {
  const paused = useMotionPaused();
  return (
    <button
      type="button"
      className={["motion-toggle", className].filter(Boolean).join(" ")}
      onClick={() => writePaused(!paused)}
    >
      <PauseIcon paused={paused} />
      <span className="motion-toggle__label">{paused ? "Play motion" : "Pause motion"}</span>
    </button>
  );
}
