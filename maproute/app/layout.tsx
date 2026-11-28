import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Atlas Run — Find the shortest route",
  description:
    "Connect two countries by land in as few border crossings as possible.",
  applicationName: "Atlas Run",
  authors: [{ name: "Adel Bordbari", url: "https://adelbordbari.github.io/" }],
  alternates: { canonical: "https://adelbordbari.github.io/maproute/" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f3f1e8",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
