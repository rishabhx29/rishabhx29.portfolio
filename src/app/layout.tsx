import type { Metadata, Viewport } from "next";
import { Doto, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { PageTransition } from "@/components/page-transition";
import { RightNavbar } from "@/components/RightNavbar";
import { MobileTabBar } from "@/components/MobileTabBar";
import { MobileTopBar } from "@/components/MobileTopBar";
import { VisitTracker } from "@/lib/playground/visit-tracker";
import { ProductionAnalytics } from "@/components/ProductionAnalytics";
import { SiteFooter } from "@/components/SiteFooter";
import { ParticleFooter } from "@/components/ParticleFooter";
import { JsonLd } from "@/components/seo/JsonLd";
import { graph, organizationNode, personNode, websiteNode } from "@/lib/seo/schema";
import {
  siteDescription,
  siteHandle,
  siteKeywords,
  siteLocale,
  siteName,
  siteTitle,
  siteUrl,
} from "@/lib/site";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const doto = Doto({
  variable: "--font-doto",
  subsets: ["latin"],
  weight: ["700"],
  display: "swap",
  preload: false,
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbfaf9" },
    { media: "(prefers-color-scheme: dark)", color: "#0f0f10" },
  ],
  colorScheme: "light dark",
};

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: siteTitle,
    template: "%s | Rishabh Tripathi Portfolio",
  },
  description: siteDescription,
  applicationName: "Rishabh Portfolio",
  keywords: siteKeywords,
  authors: [{ name: siteName, url: siteUrl }],
  creator: siteName,
  publisher: siteName,
  category: "technology",
  alternates: {
    canonical: "/",
    languages: {
      "en-US": "/",
      "x-default": "/",
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.png", type: "image/png", sizes: "256x256" },
    ],
    apple: [{ url: "/apple-icon.png", type: "image/png", sizes: "180x180" }],
  },
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    url: "/",
    siteName: "Rishabh Portfolio",
    type: "website",
    locale: siteLocale,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Rishabh Tripathi Portfolio — Full-Stack Software Engineer & Open Source Developer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: siteHandle,
    creator: siteHandle,
    title: siteTitle,
    description: siteDescription,
    images: ["/opengraph-image"],
  },
  other: {
    // Tells AI answer engines the canonical summary they may quote.
    "ai-content-summary": siteDescription,
  },
};

const siteJsonLd = graph([
  websiteNode(),
  organizationNode(),
  personNode(),
]);

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} ${doto.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#fbfaf9] dark:bg-[var(--page-bg)] text-[#17171a] dark:text-[#fafafa] transition-colors duration-300 selection:bg-orange-500/20">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:bg-white focus:text-black focus:border focus:border-black/20 focus:rounded-md focus:shadow-lg dark:focus:bg-zinc-900 dark:focus:text-white"
        >
          Skip to main content
        </a>
        <JsonLd data={siteJsonLd} />
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <RightNavbar />
          <MobileTopBar />
          <MobileTabBar />
          <VisitTracker />
          <PageTransition>{children}</PageTransition>
          <ParticleFooter />
          <SiteFooter />
        </ThemeProvider>
        {/* Vercel telemetry only on the production domains, never localhost. */}
        <ProductionAnalytics />
      </body>
    </html>
  );
}
