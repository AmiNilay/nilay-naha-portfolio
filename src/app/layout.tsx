import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

import Navbar from "@/components/layout/Navbar";
import PageNavigation from "@/components/layout/PageNavigation";
import CommandPalette from "@/components/features/CommandPalette"; // ✅ Added Command Palette Import
import Chatbot from "@/components/chatbot/Chatbot"; // ✅ Added Chatbot Import
import CursorTrail from "@/components/effects/CursorTrail";
import ContentProtection from "@/components/features/ContentProtection"; // ✅ Added Ghost Cursor Trail Background
import PageFlowTracker from "@/components/analytics/PageFlowTracker"; // ✅ Phase 3: user-flow analytics
import CacheWarmer from "@/components/providers/CacheWarmer"; // ✅ Idle-time prefetch of public page data
import ChunkErrorReload from "@/components/providers/ChunkErrorReload"; // Recover from stale-deploy chunk 404s
import ServiceWorkerRegistrar from "@/components/providers/ServiceWorkerRegistrar";
import { ThemeProvider } from "@/components/providers/ThemeProvider";

const inter = Inter({ subsets: ["latin"] });

const SITE_URL = "https://nilay-naha-portfolio.vercel.app";
const SITE_NAME = "Nilay Naha - Software Engineer";
const SITE_DESCRIPTION =
  "Nilay Naha — Software Engineer building secure REST APIs, scalable backend systems, and full-stack web applications.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: "%s | Nilay Naha",
  },
  description: SITE_DESCRIPTION,
  keywords: [
    "Nilay Naha",
    "Software Developer",
    "Python Developer",
    "Backend Developer",
    "FastAPI",
    "Node.js",
    "MongoDB",
    "Next.js",
    "Portfolio",
    "Full Stack Developer",
  ],
  authors: [{ name: "Nilay Naha", url: SITE_URL }],
  creator: "Nilay Naha",
  publisher: "Nilay Naha",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Nilay Naha - Software Developer Portfolio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: ["/og-image.png"],
    creator: "@nilay_naha",
  },
  icons: {
    icon: [
      { url: "/icon-light.png", media: "(prefers-color-scheme: light)" },
      { url: "/icon-dark.png", media: "(prefers-color-scheme: dark)" },
    ],
    apple: "/apple-touch-icon.png",
    shortcut: "/favicon.ico",
  },
  alternates: {
    canonical: SITE_URL,
  },
  manifest: "/manifest.json", // ✅ Added PWA Manifest Link
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <ContentProtection /> {/* Anti-theft guard; self-disables on /admin and /resume */}
          <CursorTrail /> {/* ✅ Added Ghost Cursor Trail Background */}
          <PageFlowTracker /> {/* ✅ Phase 3: user-flow analytics */}
          <CacheWarmer /> {/* ✅ Idle-time prefetch of public page data */}
          <ServiceWorkerRegistrar />
          <ChunkErrorReload /> {/* Reload once if an old page asks for chunks from a previous deploy */}
          <Navbar />
          <PageNavigation />
          <CommandPalette /> {/* ✅ Added Command Palette Component */}
          <Chatbot /> {/* ✅ Added Chatbot Component */}
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
