import Link from "next/link";
import SketchArt from "./sketch/SketchArt";
import { swooshMark } from "../lib/scenes";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div>
          <p className="footer__statement">
            Open for freelance work, projects <em>and collaboration.</em>
          </p>
          <SketchArt sketch={swooshMark(28)} className="footer__swoosh" mode="static" preserveAspectRatio="none" />
        </div>

        <div className="footer__reach">
          <p className="footer__sign" aria-hidden="true">
            say hello
          </p>
          <a href="mailto:wellysetiarahman2806@gmail.com" className="footer__email">
            <span>
              wellysetiarahman2806
              <wbr />
              @gmail.com
            </span>
          </a>
          <ul className="footer__links">
            <li>
              <a href="https://github.com/wellyfishy" target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
            </li>
            <li>
              <a href="https://instagram.com/wellyfishy" target="_blank" rel="noopener noreferrer">
                Instagram
              </a>
            </li>
            <li>
              <Link href="/profile">Profile</Link>
            </li>
          </ul>
        </div>

        <div className="footer__base">
          <span>Welly Setia Rahman, Samarinda, East Kalimantan</span>
          <span>wellyfishy</span>
        </div>
      </div>
    </footer>
  );
}
