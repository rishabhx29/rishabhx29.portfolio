import type { Metadata } from "next";
import { ProjectsGrid } from "@/components/ProjectsGrid";
import { ExperienceList } from "@/components/ExperienceList";
import { OpenSourceOrgs } from "@/components/OpenSourceOrgs";
import Link from "next/link";
import SoftPillButton from "@/components/pixel-perfect/soft-pill-button";
import SocialHoverCard from "@/components/pixel-perfect/social-hover-card";
import { DiscordPillButton } from "@/components/DiscordPillButton";
import { DeferredGithubGraph } from "@/components/deferred-visuals";
import { LivingBanner } from "@/components/LivingBanner";
import { TopStatusBar } from "@/components/TopStatusBar";
import { RoleRotator } from "@/components/RoleRotator";
import { FileText, Boxes } from "lucide-react";
import { StackSection } from "@/components/StackSection";
import { ProfileAvatar } from "@/components/ProfileAvatar";
import { WelcomeBubble } from "@/components/WelcomeBubble";
import { DottedDivider } from "@/components/DottedDivider";
import { JsonLd } from "@/components/seo/JsonLd";
import { graph, profilePageNode } from "@/lib/seo/schema";

function IntroCopy() {
  return (
    <>
      I design and build fast, dependable products. I&apos;ve shipped{" "}
      <span className="font-medium text-zinc-900 dark:text-zinc-100">
        Traceon, VeloKey and Tessera
      </span>
      , and I&apos;m now building{" "}
      <span className="font-medium text-zinc-900 dark:text-zinc-100">Todoke</span>
      . Along the way I&apos;ve contributed to open source across{" "}
      <span className="font-medium text-zinc-900 dark:text-zinc-100">
        Mantine, T3Code and Celery
      </span>
      , served as a Project Admin at SSoC, and contributed through GSSoC. I&apos;m
      a B.Tech CSE (AI &amp; Robotics) student at{" "}
      <span className="font-medium text-zinc-900 dark:text-zinc-100">
        VIT Chennai
      </span>{" "}
      (CGPA 9.01/10). I care about clean, readable code that people enjoy using.
    </>
  );
}

function SectionHeading({ num, title }: Readonly<{ num: string; title: string }>) {
  return (
    <div className="flex items-baseline gap-2.5 py-2">
      <span className="font-mono text-[10px] tracking-[0.1em] text-[#8f4426]/80 dark:text-[#d08962]/80">
        {num}
      </span>
      <h2 className="font-serif text-[21px] font-normal leading-tight tracking-[-0.015em] text-zinc-900 dark:text-zinc-100 sm:text-[23px]">
        {title}
      </h2>
    </div>
  );
}

const VIEW_ALL_PILL =
  "group inline-flex items-center gap-1.5 rounded-full border border-black/[0.1] bg-[var(--surface-bg)]/90 px-4 py-2 text-[12.5px] font-medium text-zinc-700 transition-all duration-200 hover:border-black/[0.2] hover:bg-[#ece7dd] hover:text-zinc-900 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:border-white/[0.1] dark:bg-[#161618] dark:text-zinc-300 dark:hover:border-white/[0.2] dark:hover:bg-[#1f1f22] dark:hover:text-zinc-100";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default function Home() {
  return (
    <div className="home-page min-h-screen w-full bg-[var(--page-bg)] dark:bg-[var(--page-bg)] relative overflow-x-hidden transition-colors duration-300">
      <JsonLd data={graph([profilePageNode()])} />

      {/* Full-bleed pixel banner. The dark/light treatment lives in
          LivingBanner; this layer only carries the compact status controls. */}
      <div className="absolute inset-x-0 top-0 z-0 h-[var(--home-banner-h)]">
        <LivingBanner />
      </div>
      <div className="absolute inset-x-0 top-0 z-30 px-3 pt-3 md:px-6 md:pt-4">
        <TopStatusBar />
      </div>

      {/* Single main landmark wrapping hero + content so "Skip to main content"
          lands directly on the H1, bio, and primary actions. */}
      <main id="main-content" className="page-column relative z-10 flex min-h-screen flex-col px-4 pb-0 pt-[calc(var(--home-banner-h)_-_var(--home-avatar-overlap))]">
        <section className="w-full">
          <div className="relative h-16 w-16 md:h-20 md:w-20">
            <ProfileAvatar
              alt="Rishabh Tripathi — Full-Stack Software Engineer Portfolio Avatar"
              priority
              sizes="(min-width: 768px) 80px, 64px"
            />
            <WelcomeBubble />
          </div>
          <h1 className="mt-3.5 font-serif text-[26px] leading-none tracking-[-0.02em] text-zinc-900 dark:text-zinc-100 md:text-[34px]">
            Rishabh Tripathi
            <span className="sr-only"> — Full-Stack Software Engineer Portfolio (rishabhx29), VIT Chennai</span>
          </h1>
          <div className="mt-2 flex flex-col">
            <RoleRotator />
            <p className="mt-1 font-mono text-[10.5px] tracking-[0.02em] text-zinc-500 dark:text-zinc-500">
              20 · Pune, India
            </p>
          </div>
          <Link
            href="/projects/todoke"
            className="mt-3.5 inline-flex w-fit items-center gap-2 rounded-full border border-black/[0.09] bg-[var(--surface-bg)]/90 px-2.5 py-1 text-[11px] text-zinc-600 transition-colors hover:border-black/[0.2] hover:text-zinc-900 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-zinc-400 dark:hover:border-white/[0.2] dark:hover:text-zinc-100"
          >
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500/60 motion-reduce:animate-none" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
            </span>
            <span>now building</span>
            <span className="font-medium text-zinc-900 dark:text-zinc-100">Todoke</span>
          </Link>
          <p className="mt-4 max-w-[66ch] text-[14px] leading-[1.68] text-zinc-600 dark:text-zinc-300 sm:text-[15px]">
            <IntroCopy />
          </p>
        </section>

        {/* Buttons */}
        <div className="flex flex-wrap items-center gap-2 mt-6">

          <Link href="/contact">
            <SoftPillButton
              as="span"
              variant="primary"
              className="px-4 py-1.5 !text-[12.5px]"
            >
              <span className="flex items-center gap-1.5">
                <svg viewBox="0 0 24 24" aria-hidden="true" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                  <polyline points="22,6 12,13 2,6"></polyline>
                </svg>
                Write me
              </span>
            </SoftPillButton>
          </Link>

          <Link href="/playground">
            <SoftPillButton
              as="span"
              variant="secondary"
              className="px-3.5 py-1.5 !text-[12.5px]"
            >
              <span className="flex items-center gap-1.5">
                <Boxes aria-hidden="true" className="w-3.5 h-3.5 opacity-75 transition-opacity duration-200 group-hover:opacity-100" />
                Explore Playground
              </span>
            </SoftPillButton>
          </Link>

        </div>

        {/* Socials */}
        <div id="contact" className="mt-7 scroll-mt-24">
          <h2 className="mb-2.5 font-mono text-[10.5px] tracking-[0.08em] text-zinc-500 dark:text-zinc-400">
            elsewhere
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {[
              { name: 'GitHub', href: 'https://github.com/rishabhx29', icon: <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" stroke="currentColor" strokeWidth="2" fill="none"></path> },
              { name: 'X', href: 'https://x.com/rishabhx29', icon: <path d="M4 4l11.733 16h4.267l-11.733 -16zM4 20l6.768 -6.768M20 4l-6.768 6.768" stroke="currentColor" strokeWidth="2" fill="none" /> },
              { name: 'LinkedIn', href: 'https://www.linkedin.com/in/rishabh-tripathi-728a77317', icon: <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2zM4 2a2 2 0 1 1-2 2 2 2 0 0 1 2-2z" stroke="currentColor" strokeWidth="2" fill="none"></path> },
            ].map((social) => (
              <SocialHoverCard key={social.name} socialName={social.name}>
                <SoftPillButton
                  as="a"
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="secondary"
                  className="px-3.5 py-1.5 !text-[12px]"
                >
                  <span className="flex items-center gap-1.5">
                    <svg viewBox="0 0 24 24" aria-hidden="true" className="w-3.5 h-3.5 opacity-75 transition-opacity duration-200 group-hover:opacity-100">
                      {social.icon}
                    </svg>
                    {social.name}
                  </span>
                </SoftPillButton>
              </SocialHoverCard>
            ))}
            <SocialHoverCard socialName="Discord">
              <DiscordPillButton
                icon={
                  <path
                    d="M19.27 5.33C17.94 4.71 16.5 4.26 15 4a.09.09 0 0 0-.07.03c-.18.33-.39.76-.53 1.09a16.09 16.09 0 0 0-4.8 0c-.14-.34-.35-.76-.54-1.09c-.01-.02-.04-.03-.07-.03c-1.5.26-2.93.71-4.27 1.33c-.01 0-.02.01-.03.02c-2.72 4.07-3.47 8.03-3.1 11.95c0 .02.01.04.03.05c1.8 1.32 3.53 2.12 5.24 2.65c.03.01.06 0 .07-.02c.4-.55.76-1.13 1.07-1.74c.02-.04 0-.08-.04-.09c-.57-.22-1.11-.48-1.64-.78c-.04-.02-.04-.08-.01-.11c.11-.08.22-.17.33-.25c.02-.02.05-.02.07-.01c3.44 1.57 7.15 1.57 10.55 0c.02-.01.05-.01.07.01c.11.09.22.17.33.26c.04.03.04.09-.01.11c-.52.31-1.07.56-1.64.78c-.04.01-.05.06-.04.09c.32.61.68 1.19 1.07 1.74c.03.01.06.02.09.01c1.72-.53 3.45-1.33 5.25-2.65c.02-.01.03-.03.03-.05c.44-4.53-.73-8.46-3.1-11.95c-.01-.01-.02-.02-.04-.02zM8.52 14.91c-1.03 0-1.89-.95-1.89-2.12s.84-2.12 1.89-2.12c1.06 0 1.9.96 1.89 2.12c0 1.17-.84 2.12-1.89 2.12zm6.97 0c-1.03 0-1.89-.95-1.89-2.12s.84-2.12 1.89-2.12c1.06 0 1.9.96 1.89 2.12c0 1.17-.83 2.12-1.89 2.12z"
                    fill="currentColor"
                  />
                }
              />
            </SocialHoverCard>
            <Link href="/resume" className="hidden md:block">
              <SoftPillButton
                as="span"
                variant="secondary"
                className="px-3.5 py-1.5 !text-[12px]"
              >
                <span className="flex items-center gap-1.5">
                  <FileText aria-hidden="true" className="h-3.5 w-3.5 opacity-75 transition-opacity duration-200 group-hover:opacity-100" />
                  Resume
                </span>
              </SoftPillButton>
            </Link>
          </div>
        </div>

        <DottedDivider />

        {/* Experiences */}
        <div id="experience" className="mt-4 flex flex-col relative z-10 scroll-mt-24">
          <SectionHeading num="01" title="Experience" />

          <div className="mt-2 block">
            <ExperienceList />

            {/* View All Button */}
            <div className="mt-4 flex justify-center py-1">
              <Link href="/experience" aria-label="View all work experiences" className={VIEW_ALL_PILL}>
                View all
                <svg viewBox="0 0 24 24" aria-hidden="true" className="w-3.5 h-3.5 text-zinc-400 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-zinc-900 dark:text-zinc-500 dark:group-hover:text-zinc-200" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <line x1="7" y1="17" x2="17" y2="7"></line>
                  <polyline points="7 7 17 7 17 17"></polyline>
                </svg>
              </Link>
            </div>
          </div>
        </div>

        <DottedDivider />

        {/* Projects */}
        <div id="projects" className="mt-4 flex flex-col relative z-10 scroll-mt-24">
          <SectionHeading num="02" title="Projects" />

          {/* Grid Container */}
          <div className="relative pb-6 pt-3">
            <ProjectsGrid />
          </div>

          {/* View All Button */}
          <div className="relative z-20 flex justify-center pb-1">
            <Link href="/projects" aria-label="View all featured projects" className={VIEW_ALL_PILL}>
              View all
              <svg viewBox="0 0 24 24" aria-hidden="true" className="w-3.5 h-3.5 text-zinc-400 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-zinc-900 dark:text-zinc-500 dark:group-hover:text-zinc-200" fill="none" stroke="currentColor" strokeWidth="2.2">
                <line x1="7" y1="17" x2="17" y2="7"></line>
                <polyline points="7 7 17 7 17 17"></polyline>
              </svg>
            </Link>
          </div>
        </div>

        <DottedDivider />

        {/* Github Graph */}
        <DeferredGithubGraph />

        <DottedDivider />

        {/* Open Source Contributions */}
        <div id="opensource" className="mt-4 scroll-mt-24">
          <OpenSourceOrgs />
        </div>

        <DottedDivider />

        {/* Stack */}
        <div id="skills" className="mt-4 flex flex-col relative z-10 scroll-mt-24">
          <div id="stack" className="-top-24 absolute pointer-events-none" />
          <SectionHeading num="04" title="Stack" />

          <StackSection />
        </div>

        {/* Quote Section — oversized serif quote with a decorative quote mark. */}
        <div className="relative -mx-4 mt-14 flex w-[calc(100%+32px)] flex-col items-center justify-center border-b border-dashed border-black/[0.14] px-4 py-14 dark:border-white/[0.12] sm:py-16">
          <span
            aria-hidden="true"
            className="font-serif text-[46px] leading-none text-[#c6bdb0] dark:text-zinc-700 sm:text-[54px]"
          >
            &rdquo;
          </span>
          <blockquote className="mt-4 max-w-[640px] text-center font-serif text-[24px] italic leading-[1.35] text-zinc-800 dark:text-zinc-100 sm:text-[30px] md:text-[34px]">
            “To become a star<br /> you must burn”
          </blockquote>
        </div>

      </main>

    </div>
  );
}
