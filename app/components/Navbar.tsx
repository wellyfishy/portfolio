"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMotionPausedClass } from "./MotionToggle";

export default function Navbar() {
  const pathname = usePathname();
  // the nav is on every page, so it keeps the pause switch's class on <html> across navigation
  useMotionPausedClass();

  return (
    <header className="nav">
      <div className="container nav__inner">
        <Link href="/" className="nav__mark" aria-label="wellyfishy, home">
          <span className="nav__mark-text">wellyfishy</span>
        </Link>

        <nav aria-label="Main">
          <ul className="nav__links">
            <li>
              <Link href="/" aria-current={pathname === "/" ? "page" : undefined}>
                <span className="nav__long">Introduction</span>
                {/* narrow phones show the short form; the full word stays the link's name */}
                <span className="nav__short" aria-hidden="true">
                  Intro
                </span>
              </Link>
            </li>
            <li>
              <Link href="/products" aria-current={pathname.startsWith("/products") ? "page" : undefined}>
                Projects
              </Link>
            </li>
            <li>
              <Link href="/profile" aria-current={pathname.startsWith("/profile") ? "page" : undefined}>
                Profile
              </Link>
            </li>
            <li className="nav__hide-sm">
              <a href="https://github.com/wellyfishy" target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
            </li>
            <li>
              <a href="mailto:wellysetiarahman2806@gmail.com" className="nav__email">
                <span className="nav__email-text">Email</span>
                <svg className="nav__email-icon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
                  <path d="M3.5 6.5h17v11h-17z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
                  <path d="M3.8 7l8.2 6.4L20.2 7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
