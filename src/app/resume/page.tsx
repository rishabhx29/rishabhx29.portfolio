import type { Metadata } from "next";
import Image from "next/image";
import { Download, ExternalLink, FileText } from "lucide-react";
import { SubpageHeader } from "@/components/SubpageHeader";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import SoftPillButton from "@/components/pixel-perfect/soft-pill-button";
import { breadcrumbNode, graph, webPageNode } from "@/lib/seo/schema";

const resumePath = "/Rishabh-Tripathi-Resume.pdf";
const pageDescription =
  "Resume of Rishabh Tripathi (rishabhx29) — B.Tech CSE (AI & Robotics) at VIT Chennai, CGPA 9.01/10. 17 upstream PRs merged into Mantine, T3 Code, Celery and fiedri; full-stack engineer in Rust, Python and TypeScript.";

export const metadata: Metadata = {
  title: "Resume",
  description: pageDescription,
  alternates: {
    canonical: "/resume",
  },
  openGraph: {
    title: "Resume | Rishabh Tripathi Portfolio",
    description:
      "Resume of Rishabh Tripathi (rishabhx29), B.Tech CSE (AI & Robotics) at VIT Chennai (CGPA 9.01/10) and full-stack software engineer.",
    url: "/resume",
  },
  twitter: {
    card: "summary_large_image",
    title: "Resume | Rishabh Tripathi Portfolio",
    description: pageDescription,
  },
};

const resumeJsonLd = graph([
  webPageNode({
    name: "Resume — Rishabh Tripathi",
    description: pageDescription,
    path: "/resume",
  }),
  breadcrumbNode([{ name: "Resume", path: "/resume" }]),
]);

export default function ResumePage() {
  return (
    <main id="main-content" className="relative min-h-screen w-full overflow-x-hidden bg-[var(--page-bg)] transition-colors duration-300 dark:bg-[var(--page-bg)]">
      <JsonLd data={resumeJsonLd} />

      <SubpageHeader
        kicker="resume"
        title="Resume"
        subtitle="Rishabh Tripathi"
        headerAs="header"
      />

      <section className="relative z-10 ml-0 mr-0 flex min-h-screen flex-col px-4 pb-12 pt-[var(--content-offset)] page-column">
        <Breadcrumbs crumbs={[{ name: "Resume", path: "/resume" }]} />
        <div className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] border border-black/10 bg-zinc-50 text-zinc-500 dark:border-white/10 dark:bg-[#0a0a0a] dark:text-zinc-400">
              <FileText className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold text-zinc-800 dark:text-zinc-200">
                Rishabh Tripathi Resume
              </p>
              <p className="text-[12px] sm:text-[11px] text-zinc-500 dark:text-zinc-400">
                PDF document
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={resumePath}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open resume in a new tab"
              title="Open in new tab"
              className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-black/10 bg-zinc-50 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:border-white/10 dark:bg-[#0a0a0a] dark:text-zinc-400 dark:hover:bg-[#121214] dark:hover:text-zinc-100"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a
              href={resumePath}
              download="Rishabh-Tripathi-Resume.pdf"
              aria-label="Download resume"
              title="Download resume"
            >
              <SoftPillButton
                as="span"
                variant="primary"
                className="px-3 py-1.5 !text-[12px]"
              >
                <span className="flex items-center gap-1.5">
                  <Download className="h-3.5 w-3.5" />
                  Download
                </span>
              </SoftPillButton>
            </a>
          </div>
        </div>

        <div className="relative aspect-[8.5/11] w-full overflow-hidden rounded-[6px] border border-black/10 bg-white shadow-sm dark:border-white/10">
          <Image
            src="/Rishabh-Tripathi-Resume.png"
            alt="Rishabh Tripathi resume"
            fill
            priority={true}
            sizes="(min-width: 768px) 800px, 100vw"
            quality={90}
            className="object-contain"
          />
        </div>

        <div className="relative mt-8">
          <div className="pointer-events-none absolute -left-4 h-[2px] w-[2px] -translate-x-1/2 -translate-y-1/2 bg-black/50 dark:bg-white/[0.25]" aria-hidden="true" />
          <div className="pointer-events-none absolute -right-4 h-[2px] w-[2px] translate-x-1/2 -translate-y-1/2 bg-black/50 dark:bg-white/[0.25]" aria-hidden="true" />
        </div>
      </section>
    </main>
  );
}
