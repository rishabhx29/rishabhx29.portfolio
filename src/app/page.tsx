import { ProjectsGrid } from "@/components/ProjectsGrid";
import { ExperienceList } from "@/components/ExperienceList";
import { OpenSourceOrgs } from "@/components/OpenSourceOrgs";
import Link from "next/link";
import SoftPillButton from "@/components/pixel-perfect/soft-pill-button";
import SocialHoverCard from "@/components/pixel-perfect/social-hover-card";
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
import { faqPageNode, graph, profilePageNode } from "@/lib/seo/schema";

/**
 * FAQ entries rendered visibly below and mirrored in FAQPage JSON-LD.
 * Answers state the facts a searcher (or an answer engine) asks about this
 * person directly, so keep the visible text and the schema text identical.
 */
const faqEntries = [
  {
    question: "Who is Rishabh Tripathi?",
    answer:
      "Rishabh Tripathi (rishabhx29) is a B.Tech Computer Science & Engineering (AI & Robotics) student at Vellore Institute of Technology, Chennai (VIT Chennai), with a CGPA of 9.01/10. He is a full-stack software engineer and open-source contributor based in Pune, India.",
  },
  {
    question: "Where does Rishabh Tripathi study?",
    answer:
      "Rishabh Tripathi studies at Vellore Institute of Technology, Chennai (VIT Chennai), pursuing a B.Tech in Computer Science & Engineering (AI & Robotics) from August 2024 to May 2028. His CGPA is 9.01/10.00, and he has solved 100+ LeetCode problems in C++ with a weekly contest rating of 1,842.",
  },
  {
    question: "Which open-source projects has Rishabh Tripathi contributed to?",
    answer:
      "Rishabh Tripathi has 15 pull requests merged into Mantine (32k stars, 7 PRs), T3 Code (89k stars, 5 PRs) and Celery (29k stars, 3 PRs), each fixing a root cause with a regression test. He was also a Project Admin at SSoC and a contributor at GSSoC.",
  },
  {
    question: "What projects has Rishabh Tripathi built?",
    answer:
      "He builds local-first and distributed systems, including tessera, a Rust/Tauri local-first search engine for images and documents; edgemem, a disagreement-durable edge memory engine in Python; and lecturelens, a serverless AWS study platform. He also shipped Traceon and VeloKey.",
  },
  {
    question: "What is Rishabh Tripathi's tech stack?",
    answer:
      "His core stack is TypeScript, Python 3.12, Rust, C++17, React 19, Next.js, Node.js, FastAPI and PostgreSQL, with AWS (Lambda, API Gateway, SQS, DynamoDB, S3, Cognito), Docker, Jenkins and GitHub Actions for cloud and DevOps.",
  },
  {
    question: "Is rishabhx29.me the official portfolio of Rishabh Tripathi?",
    answer:
      "Yes. www.rishabhx29.me is the official portfolio of Rishabh Tripathi, the B.Tech CSE (AI & Robotics) student at VIT Chennai known online as rishabhx29. It is distinct from other engineers who share the name Rishabh Tripathi.",
  },
  {
    question: "How can I contact Rishabh Tripathi or download his resume?",
    answer:
      "You can contact Rishabh Tripathi through the contact page at www.rishabhx29.me/contact, connect on LinkedIn or GitHub (@rishabhx29), and download his resume at www.rishabhx29.me/resume.",
  },
];

function IntroCopy() {
  return (
    <>
      I design and build fast, dependable products. I&apos;ve shipped{" "}
      <span className="font-medium text-zinc-800 dark:text-zinc-100">
        Traceon, VeloKey and Tessera
      </span>
      , and I&apos;m now building{" "}
      <span className="font-medium text-zinc-800 dark:text-zinc-100">Todoke</span>
      . Along the way I&apos;ve contributed to open source across{" "}
      <span className="font-medium text-zinc-800 dark:text-zinc-100">
        Mantine, T3Code and Celery
      </span>
      , served as a Project Admin at SSoC, and contributed through GSSoC. I&apos;m
      a B.Tech CSE (AI &amp; Robotics) student at{" "}
      <span className="font-medium text-zinc-800 dark:text-zinc-100">
        VIT Chennai
      </span>{" "}
      (CGPA 9.01/10). I care about clean, readable code that people enjoy using.
    </>
  );
}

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

      {/* One shared hero for both breakpoints: the same avatar overlaps the
          banner edge, and a single H1 owns the route. */}
      <section className="relative z-10 mx-auto w-full max-w-[800px] px-4 pt-[calc(var(--home-banner-h)_-_var(--home-avatar-overlap))]">
        <div className="relative h-16 w-16 md:h-20 md:w-20">
          <ProfileAvatar
            alt="Rishabh Tripathi — Full-Stack Software Engineer Portfolio Avatar"
            priority
            sizes="(min-width: 768px) 80px, 64px"
          />
          <WelcomeBubble />
        </div>
        <h1 className="mt-3 font-serif text-[24px] leading-none tracking-tight text-zinc-900 dark:text-zinc-100 md:text-[30px]">
          Rishabh Tripathi
          <span className="sr-only"> — Full-Stack Software Engineer Portfolio (rishabhx29), VIT Chennai</span>
        </h1>
        <div className="mt-1.5 flex flex-col">
          <RoleRotator />
          <p className="mt-0.5 text-[10px] text-zinc-400 dark:text-zinc-500 sm:text-[11px]">
            20, Pune, India
          </p>
        </div>
        <div className="mt-3 inline-flex w-fit items-center gap-2 rounded-full border border-black/[0.07] bg-white/55 px-2.5 py-1 text-[11px] text-zinc-600 backdrop-blur-sm dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-zinc-400">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500/60 motion-reduce:animate-none" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
          </span>
          <span>now building</span>
          <span className="font-medium text-zinc-800 dark:text-zinc-100">Todoke</span>
        </div>
        <p className="mt-4 text-[14px] leading-relaxed text-zinc-600 dark:text-zinc-300 sm:text-[15px]">
          <IntroCopy />
        </p>
      </section>

      <main id="main-content" className="page-column relative z-10 flex min-h-screen flex-col px-4 pb-0 pt-4">

        {/* Buttons */}
        <div className="flex flex-wrap items-center gap-2 mt-4">

          <Link href="/contact">
            <SoftPillButton
              as="span"
              variant="accent"
              className="px-3 py-1.5 !text-[12px]"
            >
              <div className="flex items-center gap-1.5 opacity-100">
                <svg viewBox="0 0 24 24" aria-hidden="true" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                  <polyline points="22,6 12,13 2,6"></polyline>
                </svg>
                Write me
              </div>
            </SoftPillButton>
          </Link>

          <Link href="/playground">
            <SoftPillButton
              as="span"
              variant="secondary"
              className="px-3 py-1.5 !text-[12px]"
            >
              <div className="flex items-center gap-1.5 opacity-70 group-hover:opacity-100 transition-opacity duration-300">
                <Boxes aria-hidden="true" className="w-3.5 h-3.5" />
                Explore Playground
              </div>
            </SoftPillButton>
          </Link>

        </div>

        {/* Socials */}
        <div id="contact" className="mt-6 scroll-mt-24">
          <h2 className="text-[14px] text-zinc-600 dark:text-zinc-400 mb-2">Here are my <span className="font-medium text-zinc-800 dark:text-zinc-200">socials</span></h2>
          <div className="flex flex-wrap gap-1.5">
            {[
              { name: 'GitHub', href: 'https://github.com/rishabhx29', icon: <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" stroke="currentColor" strokeWidth="2" fill="none"></path> },
              { name: 'X', href: 'https://x.com/RishabhTri8805', icon: <path d="M4 4l11.733 16h4.267l-11.733 -16zM4 20l6.768 -6.768M20 4l-6.768 6.768" stroke="currentColor" strokeWidth="2" fill="none" /> },
              { name: 'LinkedIn', href: 'https://www.linkedin.com/in/rishabh-tripathi-728a77317', icon: <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2zM4 2a2 2 0 1 1-2 2 2 2 0 0 1 2-2z" stroke="currentColor" strokeWidth="2" fill="none"></path> },
              { name: 'Discord', href: 'https://discord.com/users/jiraya_sensei2139', icon: <path d="M19.27 5.33C17.94 4.71 16.5 4.26 15 4a.09.09 0 0 0-.07.03c-.18.33-.39.76-.53 1.09a16.09 16.09 0 0 0-4.8 0c-.14-.34-.35-.76-.54-1.09c-.01-.02-.04-.03-.07-.03c-1.5.26-2.93.71-4.27 1.33c-.01 0-.02.01-.03.02c-2.72 4.07-3.47 8.03-3.1 11.95c0 .02.01.04.03.05c1.8 1.32 3.53 2.12 5.24 2.65c.03.01.06 0 .07-.02c.4-.55.76-1.13 1.07-1.74c.02-.04 0-.08-.04-.09c-.57-.22-1.11-.48-1.64-.78c-.04-.02-.04-.08-.01-.11c.11-.08.22-.17.33-.25c.02-.02.05-.02.07-.01c3.44 1.57 7.15 1.57 10.55 0c.02-.01.05-.01.07.01c.11.09.22.17.33.26c.04.03.04.09-.01.11c-.52.31-1.07.56-1.64.78c-.04.01-.05.06-.04.09c.32.61.68 1.19 1.07 1.74c.03.01.06.02.09.01c1.72-.53 3.45-1.33 5.25-2.65c.02-.01.03-.03.03-.05c.44-4.53-.73-8.46-3.1-11.95c-.01-.01-.02-.02-.04-.02zM8.52 14.91c-1.03 0-1.89-.95-1.89-2.12s.84-2.12 1.89-2.12c1.06 0 1.9.96 1.89 2.12c0 1.17-.84 2.12-1.89 2.12zm6.97 0c-1.03 0-1.89-.95-1.89-2.12s.84-2.12 1.89-2.12c1.06 0 1.9.96 1.89 2.12c0 1.17-.83 2.12-1.89 2.12z" fill="currentColor"/> },
            ].map((social) => (
              <SocialHoverCard key={social.name} socialName={social.name}>
                <SoftPillButton
                  as="a"
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="secondary"
                  className="px-3 py-1.5 !text-[12px]"
                >
                  <div className="flex items-center gap-1.5 opacity-70 group-hover:opacity-100 transition-opacity duration-300">
                    <svg viewBox="0 0 24 24" aria-hidden="true" className="w-3.5 h-3.5">
                      {social.icon}
                    </svg>
                    {social.name}
                  </div>
                </SoftPillButton>
              </SocialHoverCard>
            ))}
            <Link href="/resume" className="hidden md:block">
              <SoftPillButton
                as="span"
                variant="secondary"
                className="px-3 py-1.5 !text-[12px]"
              >
                <span className="flex items-center gap-1.5 opacity-70 transition-opacity duration-300 group-hover:opacity-100">
                  <FileText aria-hidden="true" className="h-3.5 w-3.5" />
                  Resume
                </span>
              </SoftPillButton>
            </Link>
          </div>
        </div>

        <DottedDivider />

        {/* Experiences */}
        <div id="experience" className="mt-6 flex flex-col relative z-10 scroll-mt-24">
          <div className="py-2 relative">
            <h2 className="font-serif text-[19px] font-medium text-zinc-900 dark:text-zinc-100 tracking-tight">Experiences</h2>
          </div>

          <div className="block mt-0">
            <ExperienceList />

            {/* View All Button */}
            <div className="py-4 px-4 -mx-4 flex justify-center relative hover:bg-zinc-50 dark:hover:bg-zinc-900/20 transition-colors cursor-pointer rounded-b-lg mt-0">
              <Link href="/experience" aria-label="View all work experiences" className="relative group block mt-0">
                <div className="absolute -inset-[5px] border border-black/5 dark:border-white/5 rounded-[11px] pointer-events-none transition-colors duration-300 group-hover:border-black/10 dark:group-hover:border-white/10" />
                <div className="relative flex items-center gap-1.5 px-4 py-2 bg-zinc-50 hover:bg-zinc-100 dark:bg-[#171717] dark:hover:bg-[#1e1e1e] text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 rounded-[6px] text-[13px] font-medium transition-all duration-300 border border-black/5 dark:border-white/5 shadow-sm shadow-black/20 dark:shadow-lg dark:shadow-black/80">
                  View All
                  <svg viewBox="0 0 24 24" aria-hidden="true" className="w-3.5 h-3.5 text-zinc-500 group-hover:text-zinc-900 dark:group-hover:text-zinc-300 transition-colors" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <line x1="7" y1="17" x2="17" y2="7"></line>
                    <polyline points="7 7 17 7 17 17"></polyline>
                  </svg>
                </div>
              </Link>
            </div>
          </div>
        </div>

        <DottedDivider />

        {/* Projects */}
        <div id="projects" className="mt-0 flex flex-col relative z-10 scroll-mt-24">
          <div className="py-2 relative mt-1">
            <h2 className="font-serif text-[19px] font-medium text-zinc-900 dark:text-zinc-100 tracking-tight">Projects</h2>
          </div>

          {/* Grid Container */}
          <div className="relative pt-6 pb-12 px-0 md:px-4">
            <ProjectsGrid />
          </div>

          {/* View All Button */}
          <div className="flex justify-center -mt-[19px] pb-0 relative z-20">
            <Link href="/projects" aria-label="View all featured projects" className="relative group block">
              <div className="absolute -inset-[5px] border border-black/5 dark:border-white/5 rounded-[11px] pointer-events-none transition-colors duration-300 group-hover:border-black/10 dark:group-hover:border-white/10" />
              <div className="relative flex items-center gap-1.5 px-4 py-2 bg-zinc-50 hover:bg-zinc-100 dark:bg-[#171717] dark:hover:bg-[#1e1e1e] text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 rounded-[6px] text-[13px] font-medium transition-all duration-300 border border-black/5 dark:border-white/5 shadow-sm shadow-black/20 dark:shadow-lg dark:shadow-black/80">
                View All
                <svg viewBox="0 0 24 24" aria-hidden="true" className="w-3.5 h-3.5 text-zinc-500 group-hover:text-zinc-900 dark:group-hover:text-zinc-300 transition-colors" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="7" y1="17" x2="17" y2="7"></line>
                  <polyline points="7 7 17 7 17 17"></polyline>
                </svg>
              </div>
            </Link>
          </div>
        </div>

        <DottedDivider />

        {/* Github Graph */}
        <DeferredGithubGraph />

        <DottedDivider />

        {/* Open Source Contributions */}
        <div id="opensource" className="scroll-mt-24">
          <OpenSourceOrgs />
        </div>

        <DottedDivider />

        {/* Stack */}
        <div id="skills" className="mt-6 flex flex-col relative z-10 scroll-mt-24">
          <div id="stack" className="-top-24 absolute pointer-events-none" />
          <div className="py-2 relative mt-1">
            <h2 className="font-serif text-[19px] font-medium text-zinc-900 dark:text-zinc-100 tracking-tight">Stack</h2>
          </div>

          <StackSection />
        </div>

        <DottedDivider />

        {/* FAQ — answer-first facts about Rishabh Tripathi; mirrored in
            FAQPage JSON-LD below so the visible and structured text match. */}
        <div id="faq" className="mt-6 flex flex-col relative z-10 scroll-mt-24">
          <JsonLd data={graph([faqPageNode(faqEntries)])} />
          <div className="py-2 relative mt-1">
            <h2 className="font-serif text-[19px] font-medium text-zinc-900 dark:text-zinc-100 tracking-tight">FAQ</h2>
          </div>
          {faqEntries.map((entry) => (
            <div key={entry.question} className="mt-3">
              <h3 className="text-[14px] font-medium text-zinc-800 dark:text-zinc-100">{entry.question}</h3>
              <p className="mt-1 text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-300">{entry.answer}</p>
            </div>
          ))}
        </div>

        {/* Quote Section — oversized serif quote with a decorative quote mark.
            The dashed rule anchors it like the reference block without turning
            it into a card. */}
        <div className="relative -mx-4 mt-12 flex w-[calc(100%+32px)] flex-col items-center justify-center border-b border-dashed border-black/10 px-4 py-14 dark:border-white/[0.14] sm:py-16">
          <span
            aria-hidden="true"
            className="font-serif text-[46px] leading-none text-zinc-300 dark:text-zinc-700 sm:text-[54px]"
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
