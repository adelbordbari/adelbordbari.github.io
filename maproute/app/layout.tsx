import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Atlas Run — Find the shortest route",
  description:
    "Connect two countries by land in as few border crossings as possible.",
  applicationName: "Atlas Run",
  authors: [{ name: "Adel Bordbari", url: "https://adelbordbari.github.io/" }],
  alternates: { canonical: "https://adelbordbari.github.io/projects/atlas-run/" },
  icons: { icon: "/favicon.ico" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f3f1e8",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="/assets/css/index.css" />
      </head>
      <body className="layout-default">
        <a className="skip-link" href="#content">Skip to content</a>
        <div className="site-sheet">
          <header className="site-header">
            <a className="site-identity" href="/">
              <span className="site-identity__label">Independent web notebook</span>
              <strong className="title">Adel B.</strong>
            </a>
            <nav className="site-nav" aria-label="Primary navigation">
              <a href="/"><span>Home</span></a>
              <a href="/code/"><span>Code</span></a>
              <a href="/album/"><span>Albums</span></a>
              <a href="/theater/"><span>Theater</span></a>
              <a href="/comics/"><span>Comics</span></a>
              <a href="/farsi/"><span lang="fa" dir="rtl">فارسی</span></a>
              <a href="/etc/"><span>Et cetera</span></a>
              <a href="/projects/" className="selected" aria-current="location"><span>Projects</span></a>
            </nav>
          </header>

          <main id="content" className="site-main">
            {children}
          </main>

          <footer className="site-footer">
            <div className="site-footer__copy">
              <span className="utility-label">Production note</span>
              <span>A personal notebook for code, albums, comics, reviews, and occasional rants.</span>
            </div>
            <nav className="site-nav" aria-label="External links">
              <a href="/about/"><span>About</span></a>
              <a href="mailto:bordbariadel@gmail.com"><span>Mail</span></a>
              <a href="https://github.com/adelbordbari"><span>Github</span></a>
            </nav>
          </footer>
        </div>
      </body>
    </html>
  );
}
