"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="nav">
      <div className="container nav__inner">
        <Link href="/" className="nav__mark" aria-label="wellyfishy, home">
          wellyfishy
        </Link>

        <nav aria-label="Main">
          <ul className="nav__links">
            <li className="nav__hide-sm">
              <Link href="/" aria-current={pathname === "/" ? "page" : undefined}>
                Home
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
                Email
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
