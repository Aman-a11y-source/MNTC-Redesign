import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Manrope, Unbounded } from "next/font/google";
import "./globals.css";
import "./hud/hud.css";
import { BOOT_SCRIPT } from "./hud/boot";
import Hud from "./hud/Hud";
import Loader from "./hud/Loader";
import Cursor from "./hud/Cursor";
import Horizon from "./hud/Horizon";
import WorldMount from "./hud/WorldMount";

const display = Unbounded({ variable: "--font-display", subsets: ["latin"], weight: ["400", "600", "800"], display: "swap" });
const body = Manrope({ variable: "--font-body", subsets: ["latin"], weight: ["400", "500", "600", "700"], display: "swap" });
const mono = JetBrains_Mono({ variable: "--font-mono", subsets: ["latin"], weight: ["400", "500", "600"], display: "swap" });

const DESCRIPTION =
  "Maths N Tech Club (MNTC), NIT Durgapur. The official knowledge club of National Institute of Technology, Durgapur.";

// Absolute base for Open Graph URLs. Set NEXT_PUBLIC_SITE_URL in production (Vercel sets the fallback automatically).
const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "MNTC | NIT Durgapur", template: "%s | MNTC" },
  description: DESCRIPTION,
  applicationName: "MNTC",
  openGraph: {
    type: "website",
    siteName: "Maths N Tech Club, NIT Durgapur",
    title: "MNTC | NIT Durgapur",
    description: DESCRIPTION,
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#05040a",
  colorScheme: "dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // The boot script adds world / boot classes to <html> before hydration.
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${display.variable} ${body.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
      </head>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[400] focus:px-4 focus:py-2 focus:bg-cyan focus:text-ink focus:font-bold">
          Skip to content
        </a>
        <WorldMount />
        <Hud />
        <main id="main" className="relative z-[1]">
          {children}
        </main>
        <Horizon />
        <Cursor />
        <Loader />
      </body>
    </html>
  );
}
