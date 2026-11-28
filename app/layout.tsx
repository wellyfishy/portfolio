import type { Metadata } from "next";
import { Saira_Condensed, Albert_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

const display = Saira_Condensed({
  subsets: ["latin"],
  weight: ["800"],
  display: "swap",
  variable: "--nf-display",
});

const body = Albert_Sans({
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  variable: "--nf-body",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500"],
  display: "swap",
  variable: "--nf-mono",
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
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>
        <Navbar />
        <main className="site-main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
