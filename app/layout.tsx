import type { Metadata } from "next";
import { Fraunces, Geist, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ChromaCut AI — Remove video backgrounds in your browser",
  description:
    "Drop a video. Pick a color. Get a transparent WEBM. Chroma keying powered by FFmpeg, running entirely client-side via WebAssembly. No uploads, no servers, no waiting.",
  openGraph: {
    title: "ChromaCut AI",
    description: "Browser-based chroma key video editor",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${fraunces.variable} ${geist.variable} ${jetbrains.variable}`}>
      <body className="noise">{children}</body>
    </html>
  );
}
