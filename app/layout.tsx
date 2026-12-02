import type { Metadata } from "next";
import { Newsreader, Instrument_Sans, Caveat } from "next/font/google";
import "./globals.css";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

const serif = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  display: "swap",
  variable: "--nf-serif",
});

const sans = Instrument_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--nf-sans",
});

const hand = Caveat({
  subsets: ["latin"],
  display: "swap",
  variable: "--nf-hand",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://wellyfishy.ambrilindo.com"),
  title: "wellyfishy | Fullstack Developer",
  description:
    "Portfolio of wellyfishy. Fullstack developer building realtime tournament engines, offline-first systems, and web applications.",
  keywords: [
    "wellyfishy",
    "Portfolio",
    "Fullstack Developer",
    "Django",
    "Next.js",
    "Tournament Management",
    "Realtime Scoring"
  ],
  authors: [{ name: "wellyfishy", url: "https://wellyfishy.ambrilindo.com" }],
  openGraph: {
    title: "wellyfishy | Fullstack Developer",
    description:
      "Fullstack developer building realtime tournament engines, offline-first systems, and web applications.",
    url: "https://wellyfishy.ambrilindo.com",
    siteName: "wellyfishy Portfolio",
    locale: "en_US",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${serif.variable} ${sans.variable} ${hand.variable}`}>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Navbar />
        <main id="main" className="site-main">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
