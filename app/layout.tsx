import type { Metadata, Viewport } from "next";
import { Space_Grotesk } from "next/font/google";
import "./globals.css";
import { INTRO_HEAD_SCRIPT } from "./components/IntroLoader";
import SiteChrome from "./components/SiteChrome";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-sg",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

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
    // image: app/opengraph-image.tsx (generated), overridden per event and for Anveshan
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#08070d",
  colorScheme: "dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // The intro head script adds intro-* classes to <html> before hydration.
    <html lang="en" data-scroll-behavior="smooth" className={spaceGrotesk.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: INTRO_HEAD_SCRIPT }} />
      </head>
      <body className="antialiased bg-[#08070d] text-[#f4f4f7] min-h-screen flex flex-col justify-between">
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}
