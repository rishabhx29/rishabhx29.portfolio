"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, ArrowUpRight, Hand, MousePointer2, PenTool, StickyNote } from "lucide-react";
import { DottedDivider } from "@/components/DottedDivider";
import { TopControls } from "@/components/TopControls";
import { AudioLab } from "@/components/playground/lab/AudioLab";
import { ReadingLab } from "@/components/playground/lab/ReadingLab";
import { SlingshotLab } from "@/components/playground/lab/SlingshotLab";
import { SwarmLab } from "@/components/playground/lab/SwarmLab";

const STATIONS = [
  { id: "beat-machine", num: "01", label: "Beat machine" },
  { id: "swarm", num: "02", label: "Swarm" },
  { id: "slingshot", num: "03", label: "Slingshot" },
  { id: "reading", num: "04", label: "Reading" },
  { id: "whiteboard", num: "05", label: "Whiteboard" },
] as const;

interface SectionProps {
  id: string;
  num: string;
  title: string;
  blurb: string;
  children: ReactNode;
}

function LabSection({ id, num, title, blurb, children }: Readonly<SectionProps>) {
  return (
    <section id={id} className="scroll-mt-24 py-6 sm:py-8">
      <div className="mb-5 flex flex-col gap-1.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
        <div className="flex items-baseline gap-2.5">
          <span className="font-mono text-[10px] tracking-[0.08em] text-zinc-400 dark:text-zinc-500">
            {num}
          </span>
          <h2 className="text-[20px] font-semibold leading-tight tracking-[-0.025em] text-zinc-900 dark:text-zinc-100 sm:text-[22px]">
            {title}
          </h2>
        </div>
        <p className="max-w-[360px] text-pretty text-[13px] leading-relaxed text-zinc-500 dark:text-zinc-400 sm:text-right">
          {blurb}
        </p>
      </div>
      {children}
    </section>
  );
}

export function PlaygroundLab() {
  return (
    <div className="page-column relative z-10 px-4 pb-20 pt-20 md:pt-10">
      {/* Top bar — mirrors the site's calm navigation rhythm */}
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/"
          className="group inline-flex items-center gap-1.5 rounded-md border border-black/[0.08] bg-[var(--surface-bg)] px-2.5 py-1.5 text-[12px] text-zinc-600 transition-colors hover:border-black/20 hover:text-zinc-950 dark:border-white/[0.1] dark:text-zinc-400 dark:hover:border-white/25 dark:hover:text-zinc-100"
        >
          <ArrowLeft
            className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5"
            aria-hidden="true"
          />
          Home
        </Link>

        <div className="max-md:hidden">
          <TopControls />
        </div>
      </div>

      {/* Header — quiet serif matching the homepage voice */}
      <header className="mt-10 pb-2">
        <p className="font-mono text-[10px] tracking-[0.14em] text-zinc-400 dark:text-zinc-500">
          playground
        </p>
        <h1 className="mt-2 font-serif text-[38px] font-normal leading-[1.05] tracking-[-0.02em] text-zinc-900 dark:text-zinc-50 sm:text-[46px]">
          Off the clock.
        </h1>
        <p className="mt-3 max-w-[540px] text-[14px] leading-relaxed text-zinc-600 dark:text-zinc-400">
          A few small things I built to mess around with — sketch a beat, steer a flock, aim a
          slingshot, or see what&apos;s on my reading shelf.
        </p>

        {/* Quiet jump links */}
        <nav aria-label="Jump to section" className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
          {STATIONS.map((station) => (
            <a
              key={station.id}
              href={`#${station.id}`}
              className="group inline-flex items-baseline gap-1 font-mono text-[11px] text-zinc-500 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              <span className="text-[9px] text-zinc-400 group-hover:text-[#8f4426] dark:text-zinc-600 dark:group-hover:text-[#d08962]">
                {station.num}
              </span>
              {station.label}
            </a>
          ))}
        </nav>
      </header>

      <DottedDivider />

      {/* 01 — Beat machine & Desk radio */}
      <LabSection
        id="beat-machine"
        num="01"
        title="Beat machine"
        blurb="Sketch a loop with the pads, or play the vinyl on the right."
      >
        <AudioLab />
      </LabSection>

      <DottedDivider />

      {/* 02 — Swarm */}
      <LabSection
        id="swarm"
        num="02"
        title="Swarm"
        blurb="135 boids reacting to your cursor. Drop pillars to steer them."
      >
        <SwarmLab />
      </LabSection>

      <DottedDivider />

      {/* 03 — Slingshot */}
      <LabSection
        id="slingshot"
        num="03"
        title="Slingshot"
        blurb="Pull back the band and aim for the rings. Bullseyes score 3."
      >
        <SlingshotLab />
      </LabSection>

      <DottedDivider />

      {/* 04 — Reading shelf */}
      <LabSection
        id="reading"
        num="04"
        title="Reading"
        blurb="What's open right now and what's next on the shelf."
      >
        <ReadingLab />
      </LabSection>

      <DottedDivider />

      {/* 05 — Whiteboard portal */}
      <LabSection
        id="whiteboard"
        num="05"
        title="Whiteboard"
        blurb="A zoomable pinboard for photos, sketches, and notes."
      >
        <Link
          href="/playground/canvas"
          className="group relative block overflow-hidden rounded-[12px] border border-black/[0.09] bg-[var(--surface-bg)] transition-colors hover:border-black/20 dark:border-white/[0.1] dark:hover:border-white/25"
        >
          {/* Mini drafting-board toolbar chrome */}
          <div className="flex items-center justify-between border-b border-black/[0.07] px-4 py-2.5 dark:border-white/[0.08]">
            <div className="flex items-center gap-3 font-mono text-[9px] tracking-[0.08em] text-zinc-400 dark:text-zinc-500">
              <span>field notebook</span>
              <span className="hidden h-2.5 w-px bg-black/[0.1] dark:bg-white/[0.12] sm:inline-block" aria-hidden="true" />
              <span className="hidden items-center gap-2 sm:inline-flex" aria-hidden="true">
                <MousePointer2 className="h-3 w-3 text-zinc-700 dark:text-zinc-300" />
                <Hand className="h-3 w-3" />
                <PenTool className="h-3 w-3" />
                <StickyNote className="h-3 w-3" />
              </span>
            </div>
            <span className="font-mono text-[9px] tabular-nums tracking-[0.08em] text-zinc-400 dark:text-zinc-500">
              100% · zoom &amp; pan
            </span>
          </div>

          {/* Blueprint grid pinboard stage */}
          <div className="relative h-72 w-full overflow-hidden bg-[linear-gradient(rgba(120,100,76,0.07)_1px,transparent_1px),linear-gradient(90deg,rgba(120,100,76,0.07)_1px,transparent_1px)] bg-[length:26px_26px] dark:bg-[linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] sm:h-80">
            {/* Hand-drawn dashed ink connector path */}
            <svg
              viewBox="0 0 760 310"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full text-zinc-500/45 transition-colors duration-300 group-hover:text-[#8f4426]/65 dark:text-zinc-400/35 dark:group-hover:text-[#d08962]/65"
            >
              <path
                d="M175 182 C250 130, 290 120, 345 148"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeDasharray="5 5"
                strokeLinecap="round"
              />
              <path
                d="M465 112 C515 88, 555 96, 595 130"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeDasharray="5 5"
                strokeLinecap="round"
              />
            </svg>

            {/* Left polaroid — Altitude */}
            <div className="absolute left-[4%] top-[18%] h-[156px] w-[128px] -rotate-6 bg-[#fdfbf7] p-1.5 pb-6 shadow-[0_14px_30px_rgba(32,26,21,0.16)] ring-1 ring-black/[0.06] transition-transform duration-500 ease-out group-hover:-translate-x-1.5 group-hover:-translate-y-2 group-hover:-rotate-9 dark:bg-zinc-100 dark:shadow-[0_14px_32px_rgba(0,0,0,0.48)] sm:left-[7%] sm:h-[184px] sm:w-[152px]">
              <span
                aria-hidden="true"
                className="absolute -top-2.5 left-1/2 h-4 w-10 -translate-x-1/2 rotate-2 bg-[#e8dfc8]/80 shadow-sm dark:bg-[#d8ceb8]/75"
              />
              <div className="relative h-full w-full overflow-hidden">
                <Image src="/Playground/1.jpeg" alt="" fill sizes="152px" className="object-cover" />
              </div>
              <p className="mt-1 truncate font-mono text-[7px] tracking-[0.08em] text-zinc-500">
                ALTITUDE
              </p>
            </div>

            {/* Center polaroid — Off-grid */}
            <div className="absolute left-1/2 top-[11%] z-10 h-[172px] w-[142px] -translate-x-1/2 rotate-2 bg-[#fdfbf7] p-1.5 pb-6 shadow-[0_18px_38px_rgba(32,26,21,0.2)] ring-1 ring-black/[0.06] transition-transform duration-500 ease-out group-hover:-translate-y-3 group-hover:rotate-1 dark:bg-zinc-100 dark:shadow-[0_18px_40px_rgba(0,0,0,0.55)] sm:left-[44%] sm:h-[204px] sm:w-[168px]">
              <span
                aria-hidden="true"
                className="absolute -top-2.5 left-1/2 h-4 w-12 -translate-x-1/2 -rotate-2 bg-[#e8dfc8]/80 shadow-sm dark:bg-[#d8ceb8]/75"
              />
              <div className="relative h-full w-full overflow-hidden">
                <Image src="/Playground/2.jpeg" alt="" fill sizes="168px" className="object-cover" />
              </div>
              <p className="mt-1 truncate font-mono text-[7px] tracking-[0.08em] text-zinc-500">
                OUTSIDE THE EDITOR
              </p>
            </div>

            {/* Sticky note (desktop & wider mobile) */}
            <div className="absolute right-[5%] top-[14%] z-20 hidden w-[150px] rotate-3 rounded-[3px] border border-black/[0.09] bg-[#f5efe1] p-3 shadow-[0_10px_24px_rgba(32,26,21,0.14)] transition-transform duration-500 ease-out group-hover:-translate-y-2 group-hover:rotate-1 dark:border-white/[0.12] dark:bg-[#1f1e1c] sm:block md:right-[11%]">
              <p className="font-mono text-[7px] tracking-[0.12em] text-[#8f4426] dark:text-[#d08962]">
                note
              </p>
              <p className="mt-1.5 font-serif text-[12px] italic leading-snug text-zinc-800 dark:text-zinc-200">
                Rearrange photos, sketch over the grid, and export a PNG.
              </p>
            </div>

            {/* Right polaroid — Capture 03 */}
            <div className="absolute right-[4%] top-[24%] h-[142px] w-[116px] rotate-7 bg-[#fdfbf7] p-1.5 pb-5 shadow-[0_14px_28px_rgba(32,26,21,0.16)] ring-1 ring-black/[0.06] transition-transform duration-500 ease-out group-hover:translate-x-1.5 group-hover:-translate-y-1.5 group-hover:rotate-10 dark:bg-zinc-100 dark:shadow-[0_14px_30px_rgba(0,0,0,0.48)] sm:right-[7%] sm:top-[38%] sm:h-[126px] sm:w-[108px] md:right-[16%]">
              <div className="relative h-full w-full overflow-hidden">
                <Image src="/Playground/3.jpeg" alt="" fill sizes="116px" className="object-cover" />
              </div>
              <p className="mt-1 truncate font-mono text-[6px] tracking-[0.08em] text-zinc-500">
                CAPTURE 03
              </p>
            </div>

            {/* Small GSSoC badge pinned bottom-left */}
            <div className="absolute bottom-[13%] left-[21%] hidden h-14 w-14 -rotate-6 drop-shadow-[0_8px_16px_rgba(24,20,16,0.22)] transition-transform duration-500 ease-out group-hover:-translate-y-1.5 group-hover:rotate-0 sm:block">
              <Image
                src="/Playground/Gssoc-badge.webp"
                alt=""
                fill
                sizes="56px"
                className="object-contain"
              />
            </div>

            {/* Bottom-center quiet action dock */}
            <div className="absolute inset-x-0 bottom-3.5 z-30 flex justify-center px-4">
              <div className="inline-flex items-center gap-3 rounded-full border border-black/[0.11] bg-[var(--surface-bg)]/95 p-1.5 shadow-[0_10px_28px_rgba(24,20,16,0.14)] backdrop-blur-md dark:border-white/[0.14] dark:shadow-[0_10px_30px_rgba(0,0,0,0.48)] sm:pl-4">
                <span className="hidden font-mono text-[9px] tracking-[0.08em] text-zinc-500 dark:text-zinc-400 sm:inline">
                  photos · ink notes · PNG export
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-zinc-900 px-3.5 py-1.5 font-mono text-[10px] font-medium tracking-[0.05em] text-zinc-50 transition-colors group-hover:bg-[#8f4426] dark:bg-zinc-100 dark:text-zinc-950 dark:group-hover:bg-[#d08962]">
                  Open canvas
                  <ArrowUpRight
                    className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </div>
          </div>
        </Link>
      </LabSection>
    </div>
  );
}
