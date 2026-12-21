import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { TopControls } from "@/components/TopControls";
import { CurrentTime } from "@/components/CurrentTime";
import { FooterBackground } from "@/components/FooterBackground";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { aboutPageNode, breadcrumbNode, faqPageNode, graph, type FaqItem } from "@/lib/seo/schema";
import {
  absoluteUrl,
  siteDescription,
  siteEducation,
  siteEmail,
  siteLocation,
  siteSocials,
} from "@/lib/site";

const pageDescription =
  "About Rishabh Tripathi (rishabhx29) — B.Tech CSE (AI & Robotics) student at VIT Chennai, CGPA 9.01/10, full-stack engineer and open-source contributor based in Pune, India.";

export const metadata: Metadata = {
  title: "About Rishabh Tripathi — VIT Chennai",
  description: pageDescription,
  keywords: [
    "Rishabh Tripathi",
    "Rishabh Tripathi portfolio",
    "Rishabh VIT Chennai",
    "Rishabh Tripathi VIT Chennai",
    "rishabhx29 about",
    "who is Rishabh Tripathi",
  ],
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About Rishabh Tripathi | Rishabh Tripathi Portfolio",
    description: pageDescription,
    url: "/about",
    type: "profile",
  },
  twitter: {
    card: "summary_large_image",
    title: "About Rishabh Tripathi — VIT Chennai",
    description: pageDescription,
  },
};

const facts: { label: string; value: string }[] = [
  { label: "Full name", value: "Rishabh Tripathi" },
  { label: "Online handle", value: "rishabhx29" },
  { label: "Education", value: `${siteEducation.degree}, ${siteEducation.university} (${siteEducation.shortName})` },
  { label: "Period & CGPA", value: `${siteEducation.period} · CGPA ${siteEducation.cgpa}` },
  { label: "Location", value: siteLocation },
  { label: "Role", value: "Full-Stack Software Engineer & open-source contributor" },
  {
    label: "Open source",
    value: "15 PRs merged into Mantine, T3 Code and Celery; Project Admin at SSoC; contributor at GSSoC",
  },
  { label: "Core stack", value: "TypeScript, Python, Rust, C++, React, Next.js, Node.js, FastAPI, PostgreSQL, AWS" },
  { label: "Competitive programming", value: "100+ LeetCode problems in C++, weekly contest rating 1,842" },
  { label: "Email", value: siteEmail },
];

const profiles: { label: string; href: string }[] = [
  { label: "GitHub — @rishabhx29", href: siteSocials.github },
  { label: "LinkedIn — Rishabh Tripathi", href: siteSocials.linkedin },
  { label: "LeetCode — Rishabh2903", href: siteSocials.leetcode },
  { label: "X — @RishabhTri8805", href: siteSocials.x },
];

const explore: { label: string; href: string; note: string }[] = [
  { label: "Projects", href: "/projects", note: "Shipped work: Tessera, Traceon, VeloKey, Todoke and more" },
  { label: "Experience", href: "/experience", note: "Internship and open-source leadership" },
  { label: "Open-source contributions", href: "/pull-requests", note: "Merged PRs grouped by organization" },
  { label: "Writing", href: "/blogs", note: "Long-form notes on engineering and open source" },
  { label: "Playground", href: "/playground", note: "Interactive beat machine, swarm, slingshot, reading shelf, whiteboard" },
  { label: "Reading list", href: "/library/reading", note: "Books currently being read and queued next" },
  { label: "Resume", href: "/resume", note: "Downloadable PDF resume" },
  { label: "Contact", href: "/contact", note: "Email and enquiry form" },
];

const faqs: readonly FaqItem[] = [
  {
    question: "Who is Rishabh Tripathi?",
    answer:
      "Rishabh Tripathi (handle: rishabhx29) is a B.Tech CSE (AI & Robotics) student at VIT Chennai (CGPA 9.01/10) and a full-stack software engineer based in Pune, India.",
  },
  {
    question: "What projects has Rishabh Tripathi built?",
    answer:
      "He has shipped Tessera (local-first semantic search for images and documents), Traceon (codebase analysis and timeline tool), VeloKey (typing performance platform), and Mitra (offline voice assistant), and is currently building Todoke.",
  },
  {
    question: "What open-source projects has Rishabh Tripathi contributed to?",
    answer:
      "He has 15 pull requests merged upstream into Mantine, T3 Code, and Celery, served as a Project Admin at Social Summer of Code (SSoC), and contributed through GirlScript Summer of Code (GSSoC).",
  },
  {
    question: "How can I contact Rishabh Tripathi or download his resume?",
    answer: `You can reach him at ${siteEmail}, submit a message on /contact, or download his PDF resume from /resume.`,
  },
];

export default function AboutPage() {
  const jsonLd = graph([
    aboutPageNode(),
    breadcrumbNode([{ name: "About", path: "/about" }]),
    faqPageNode("/about", faqs),
  ]);

  return (
    <div className="min-h-screen w-full bg-[var(--page-bg)] dark:bg-[var(--page-bg)] relative overflow-x-hidden transition-colors duration-300">
      <JsonLd data={jsonLd} />

      <div className="absolute left-0 right-0 page-band top-0 h-[var(--banner-h)] -z-0 pointer-events-auto">
        <FooterBackground />
        <div className="absolute bottom-3 right-2 z-10 pointer-events-auto">
          <CurrentTime />
        </div>
      </div>

      <div className="absolute left-0 right-0 page-band top-[var(--banner-h)] h-[var(--profile-h)] flex items-center px-4 z-50">
        <div className="flex w-full items-center justify-between">
          <div className="flex items-center gap-5">
            <Link
              href="/"
              aria-label="Back to home"
              className="group flex items-center justify-center w-8 h-8 rounded-md bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/50 text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-all hover:bg-zinc-200 dark:hover:bg-zinc-800"
            >
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
            </Link>
            <div className="flex flex-col justify-center">
              <h1 className="text-[20px] sm:text-[24px] font-bold text-zinc-800 dark:text-zinc-100 tracking-tight leading-none mb-0.5 [text-shadow:-1.5px_0_0_rgba(0,200,255,0.3),1.5px_0_0_rgba(255,80,0,0.3)] dark:text-zinc-100 dark:[text-shadow:-1.5px_0_0_rgba(0,200,255,0.6),1.5px_0_0_rgba(255,80,0,0.6)]">
                About Rishabh Tripathi
              </h1>
              <p className="text-[12px] text-zinc-500 dark:text-zinc-400">
                VIT Chennai · CSE (AI &amp; Robotics) · @rishabhx29
              </p>
            </div>
          </div>
          <div className="flex items-start justify-end gap-2 sm:gap-3 h-20 sm:h-24 py-1 max-md:hidden">
            <TopControls />
          </div>
        </div>
      </div>

      <main
        id="main-content"
        className="ml-0 mr-0 page-column pt-[var(--content-offset)] pb-16 px-4 flex flex-col z-10 relative"
      >
        <Breadcrumbs crumbs={[{ name: "About", path: "/about" }]} />

        <p className="mt-4 max-w-[640px] text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-200">
          Rishabh Tripathi (rishabhx29) is a B.Tech Computer Science &amp; Engineering
          (AI &amp; Robotics) student at Vellore Institute of Technology, Chennai
          (VIT Chennai), with a CGPA of 9.01/10. He is a full-stack software engineer
          and open-source contributor based in Pune, India, who builds local-first and
          distributed systems in Rust, Python and TypeScript — including Tessera, a
          local-first search engine for images and documents.
        </p>
        <p className="mt-3 max-w-[640px] text-[14px] leading-relaxed text-zinc-600 dark:text-zinc-300">
          This is his official portfolio. It is distinct from other engineers who share
          the name Rishabh Tripathi: this Rishabh Tripathi studies at VIT Chennai and
          publishes as <span className="font-medium text-zinc-800 dark:text-zinc-100">@rishabhx29</span> on
          GitHub, LinkedIn, LeetCode and X. He has 15 pull requests merged into Mantine,
          T3 Code and Celery, served as a Project Admin at SSoC, and contributed through
          GSSoC, with 100+ LeetCode problems solved in C++.
        </p>

        <h2 className="mt-10 text-[17px] font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Rishabh Tripathi — quick facts
        </h2>
        <dl className="mt-4 max-w-[640px] border-t border-dashed border-black/10 dark:border-white/[0.12]">
          {facts.map((fact) => (
            <div
              key={fact.label}
              className="grid grid-cols-[130px_1fr] gap-3 border-b border-dashed border-black/10 py-3 dark:border-white/[0.12] sm:grid-cols-[180px_1fr]"
            >
              <dt className="text-[12px] font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                {fact.label}
              </dt>
              <dd className="text-[13.5px] leading-relaxed text-zinc-700 dark:text-zinc-200">
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>

        <h2 className="mt-10 text-[17px] font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Profiles
        </h2>
        <ul className="mt-3 flex max-w-[640px] flex-col gap-1.5">
          {profiles.map((profile) => (
            <li key={profile.href}>
              <a
                href={profile.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[13.5px] text-zinc-600 hover:text-orange-600 dark:text-zinc-300 dark:hover:text-orange-400"
              >
                {profile.label}
                <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5 opacity-60" />
              </a>
            </li>
          ))}
        </ul>

        <h2 className="mt-10 text-[17px] font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Frequently asked questions
        </h2>
        <dl className="mt-3 max-w-[640px] border-t border-dashed border-black/10 dark:border-white/[0.12]">
          {faqs.map((item) => (
            <div
              key={item.question}
              className="border-b border-dashed border-black/10 py-3.5 dark:border-white/[0.12]"
            >
              <dt className="text-[14px] font-semibold text-zinc-900 dark:text-zinc-100">
                {item.question}
              </dt>
              <dd className="mt-1.5 text-[13.5px] leading-relaxed text-zinc-600 dark:text-zinc-300">
                {item.answer}
              </dd>
            </div>
          ))}
        </dl>

        <h2 className="mt-10 text-[17px] font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Explore this portfolio
        </h2>
        <ul className="mt-3 flex max-w-[640px] flex-col border-t border-dashed border-black/10 dark:border-white/[0.12]">
          {explore.map((item) => (
            <li
              key={item.href}
              className="border-b border-dashed border-black/10 dark:border-white/[0.12]"
            >
              <Link
                href={item.href}
                className="flex items-baseline justify-between gap-4 py-3 text-[13.5px] text-zinc-700 hover:text-orange-600 dark:text-zinc-200 dark:hover:text-orange-400"
              >
                <span className="font-medium">{item.label}</span>
                <span className="text-right text-zinc-500 dark:text-zinc-400">{item.note}</span>
              </Link>
            </li>
          ))}
        </ul>

        <p className="mt-8 text-[12px] text-zinc-500 dark:text-zinc-400">
          Official site:{" "}
          <a href={absoluteUrl("/")} className="font-medium text-zinc-700 hover:underline dark:text-zinc-300">
            www.rishabhx29.me
          </a>{" "}
          · {siteDescription}
        </p>
      </main>
    </div>
  );
}
