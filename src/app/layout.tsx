import type { Metadata, Viewport } from "next";
import { Doto, Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { PageTransition } from "@/components/page-transition";
import { RightNavbar } from "@/components/RightNavbar";
import { MobileTopBar } from "@/components/MobileTopBar";
import { VisitTracker } from "@/lib/playground/visit-tracker";
import { ProductionAnalytics } from "@/components/ProductionAnalytics";
import { SiteFooter } from "@/components/SiteFooter";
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

// Display serif behind every `font-serif` heading. Matches the face the OG
// card already sets its title in, instead of the OS default serif.
const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f4f1ea",
  colorScheme: "light",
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
    types: {
      "application/rss+xml": "/feed.xml",
    },
  },
  // Set GOOGLE_SITE_VERIFICATION / BING_SITE_VERIFICATION in the deployment
  // env (Vercel) to emit these tags. Bing ownership also feeds ChatGPT/Copilot
  // search, which index from Bing — a Google-only setup misses that surface.
  verification: {
    ...(process.env.GOOGLE_SITE_VERIFICATION
      ? { google: process.env.GOOGLE_SITE_VERIFICATION }
      : {}),
    ...(process.env.BING_SITE_VERIFICATION
      ? { other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION } }
      : {}),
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
  },
  twitter: {
    card: "summary_large_image",
    site: siteHandle,
    creator: siteHandle,
    title: siteTitle,
    description: siteDescription,
  },
  other: {
    // Tells AI answer engines the canonical summary they may quote.
    "ai-content-summary": siteDescription,
    // Legacy geo tags: ignored by Google ranking, still read by some local
    // answer engines and directories when resolving "near Pune / VIT Chennai".
    "geo.region": "IN-MH",
    "geo.placename": "Pune, India",
    classification: "portfolio",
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
      className={`${geistSans.variable} ${geistMono.variable} ${doto.variable} ${instrumentSerif.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[var(--page-bg)] dark:bg-[var(--page-bg)] text-[#17171a] dark:text-[#fafafa] transition-colors duration-300 selection:bg-orange-500/20">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:bg-white focus:text-black focus:border focus:border-black/20 focus:rounded-md focus:shadow-lg dark:focus:bg-zinc-900 dark:focus:text-white"
        >
          Skip to main content
        </a>
        <JsonLd data={siteJsonLd} />
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          <RightNavbar />
          <MobileTopBar />
          <VisitTracker />
          <PageTransition>{children}</PageTransition>
          <SiteFooter />
        </ThemeProvider>
        {/* Vercel telemetry only on the production domains, never localhost. */}
        <ProductionAnalytics />
      </body>
    </html>
  );
}
