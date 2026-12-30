import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { PlaygroundStamps } from "@/components/playground/PlaygroundStamps";
import { getLibraryItems, type LibraryKind } from "@/data/libraryData";

function SectionLabel({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <p className="font-mono text-[9px] font-medium tracking-[0.18em] text-zinc-400 dark:text-zinc-500">
      {children}
    </p>
  );
}

function isPlaceholderItem(meta: string) {
  return meta.toLowerCase().startsWith("add a ");
}

/** Flat shelf row for the library: covers fanned on the left, marginalia on the right. No nested cards. */
function ShelfRow({ kind, label, blurb }: Readonly<{ kind: LibraryKind; label: string; blurb: string }>) {
  const realItems = getLibraryItems(kind).filter((item) => !isPlaceholderItem(item.meta));
  const items = realItems.slice(0, 2);
  const rotations = ["-rotate-6", "rotate-3"];

  if (items.length === 0) {
    return (
      <Link
        href={`/library/${kind}`}
        className="group grid grid-cols-[128px_1fr] items-center gap-5 py-5 sm:grid-cols-[172px_1fr]"
      >
        <div className="flex h-[84px] items-center justify-center rounded-[10px] border border-dashed border-black/[0.12] bg-black/[0.015] px-3 text-center transition-colors group-hover:border-black/20 dark:border-white/[0.14] dark:bg-white/[0.02] dark:group-hover:border-white/25 sm:h-[96px]">
          <span className="font-mono text-[8px] tracking-[0.14em] text-zinc-400 dark:text-zinc-500">
            QUEUE OPEN
          </span>
        </div>
        <div className="min-w-0">
          <SectionLabel>{kind}</SectionLabel>
          <p className="mt-1 flex items-center gap-1.5 text-[15px] font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            {label}
            <ArrowUpRight
              className="h-3.5 w-3.5 text-zinc-400 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </p>
          <p className="mt-0.5 text-[12px] leading-relaxed text-zinc-500 dark:text-zinc-400">
            Nothing logged yet — {blurb.toLowerCase()}
          </p>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={`/library/${kind}`}
      className="group grid grid-cols-[128px_1fr] items-center gap-5 py-5 sm:grid-cols-[172px_1fr]"
    >
      <div className="relative h-[104px] sm:h-[128px]">
        {items.map((item, index) => (
          <div
            key={item.slug}
            className={`absolute bottom-0 h-[96px] w-[64px] overflow-hidden rounded-[7px] border border-white/20 shadow-[0_12px_26px_rgba(0,0,0,0.28)] transition-transform duration-300 ease-out group-hover:-translate-y-2 group-hover:rotate-0 sm:h-[118px] sm:w-[78px] ${rotations[index]}`}
            style={{ left: `${index * 44}%`, zIndex: index + 1 }}
          >
            {item.image ? (
              <Image
                src={item.image}
                alt={`${item.title} cover`}
                fill
                className="object-cover"
                sizes="78px"
              />
            ) : (
              <div
                className="flex h-full w-full flex-col justify-between p-2"
                style={{ backgroundImage: item.cover }}
              >
                <span className="font-mono text-[6px] tracking-[0.12em] text-white/55">
                  {item.status.toUpperCase()}
                </span>
                <span className="text-[8px] font-semibold leading-[1.05] text-white">{item.title}</span>
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="min-w-0">
        <SectionLabel>{kind}</SectionLabel>
        <p className="mt-1 flex items-center gap-1.5 text-[15px] font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          {label}
          <ArrowUpRight
            className="h-3.5 w-3.5 text-zinc-400 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </p>
        <p className="mt-0.5 text-[12px] leading-relaxed text-zinc-500 dark:text-zinc-400">{blurb}</p>
        <p className="mt-2 truncate font-mono text-[9px] tracking-[0.1em] text-zinc-400 dark:text-zinc-500">
          {items.map((item) => item.title).join("  ·  ")}
        </p>
      </div>
    </Link>
  );
}

export function PlaygroundBento() {
  return (
    <div className="page-column relative z-10 px-4 pb-20 pt-20 md:pt-12">
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/"
          className="group inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.12em] text-zinc-500 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" aria-hidden="true" />
          BACK
        </Link>
        <p className="font-mono text-[9px] tracking-[0.14em] text-zinc-400 dark:text-zinc-500">
          FIELD · SHELF · NOTEBOOK
        </p>
      </div>

      <header className="mt-10">
        <p className="font-mono text-[10px] font-medium tracking-[0.2em] text-zinc-400 dark:text-zinc-500">
          playground / off the clock
        </p>
        <h1 className="mt-3 max-w-[700px] text-[34px] font-semibold leading-[1.02] tracking-[-0.045em] text-zinc-950 dark:text-zinc-50 sm:text-[48px]">
          Small experiments, side quests, and the occasional{" "}
          <span className="font-serif font-normal italic tracking-[-0.02em]">
            detour.
          </span>
        </h1>
        <p className="mt-4 max-w-[570px] text-[14px] leading-relaxed text-zinc-600 dark:text-zinc-400">
          A desk of things I make when I&apos;m not shipping. Touch things — this page
          expects to be handled.
        </p>
      </header>

      <PlaygroundStamps />

      {/* Field evidence — photos and the recent build, set loose without card chrome. */}
      <div className="mt-12 grid gap-10 border-t border-black/[0.08] pt-10 dark:border-white/[0.09] md:grid-cols-5 md:gap-8">
        <Link href="/playground/canvas" className="group relative block md:col-span-3">
          <div className="flex items-end justify-between gap-3">
            <div>
              <SectionLabel>field notes / 07</SectionLabel>
              <p className="mt-1 text-[15px] font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                Outside the editor
              </p>
              <p className="mt-0.5 text-[12px] text-zinc-500 dark:text-zinc-400">
                3 previewed here · 7 pinned on the notebook wall.
              </p>
            </div>
            <ArrowUpRight
              className="h-4 w-4 shrink-0 text-zinc-400 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </div>
          <div className="relative mt-5 h-[280px] sm:h-[320px]">
            <div className="absolute left-[2%] top-[6%] h-[82%] w-[40%] -rotate-6 bg-white p-2 pb-7 shadow-[0_18px_36px_rgba(32,26,21,0.18)] transition-transform duration-500 group-hover:-rotate-9 group-hover:-translate-y-1 dark:bg-zinc-100 dark:shadow-[0_18px_36px_rgba(0,0,0,0.45)]">
              <div className="relative h-full w-full overflow-hidden">
                <Image src="/Playground/1.jpeg" alt="Green hills and a lake seen from a mountain viewpoint" fill className="object-cover" sizes="(min-width: 768px) 240px, 42vw" />
              </div>
            </div>
            <div className="absolute left-[31%] top-[16%] z-10 h-[86%] w-[38%] rotate-2 bg-white p-2 pb-7 shadow-[0_22px_42px_rgba(32,26,21,0.22)] transition-transform duration-500 group-hover:rotate-4 group-hover:-translate-y-2 dark:bg-zinc-100 dark:shadow-[0_22px_42px_rgba(0,0,0,0.5)]">
              <div className="relative h-full w-full overflow-hidden">
                <Image src="/Playground/2.jpeg" alt="Rishabh seated on a rock during a hike" fill className="object-cover" sizes="(min-width: 768px) 230px, 40vw" />
              </div>
            </div>
            <div className="absolute right-[2%] top-[2%] h-[76%] w-[36%] -rotate-3 bg-white p-2 pb-7 shadow-[0_18px_36px_rgba(32,26,21,0.18)] transition-transform duration-500 group-hover:-rotate-5 group-hover:-translate-y-1 dark:bg-zinc-100 dark:shadow-[0_18px_36px_rgba(0,0,0,0.45)]">
              <div className="relative h-full w-full overflow-hidden">
                <Image src="/Playground/3.jpeg" alt="Personal field photograph from the playground collection" fill className="object-cover" sizes="(min-width: 768px) 210px, 36vw" />
              </div>
            </div>
          </div>
        </Link>

        <div className="flex flex-col gap-8 md:col-span-2">
          <Link href="/projects/serumui" className="group block">
            <div className="overflow-hidden rounded-[10px] border border-black/[0.09] shadow-[0_14px_32px_rgba(32,26,21,0.10)] dark:border-white/[0.12] dark:shadow-[0_14px_32px_rgba(0,0,0,0.35)]">
              <div className="flex items-center gap-1.5 border-b border-black/[0.07] bg-zinc-100/80 px-3 py-2 dark:border-white/[0.08] dark:bg-white/[0.04]">
                <span className="h-2 w-2 rounded-full bg-zinc-300 dark:bg-zinc-600" />
                <span className="h-2 w-2 rounded-full bg-zinc-300 dark:bg-zinc-600" />
                <span className="h-2 w-2 rounded-full bg-zinc-300 dark:bg-zinc-600" />
                <span className="ml-2 truncate font-mono text-[8px] tracking-[0.12em] text-zinc-400 dark:text-zinc-500">
                  serumui — blood components
                </span>
              </div>
              <div className="relative aspect-[16/10] overflow-hidden bg-zinc-100 dark:bg-zinc-900">
                <Image
                  src="/project-image/SerumUI.png"
                  alt="SerumUI Blood component library"
                  fill
                  className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                  sizes="(min-width: 768px) 300px, 90vw"
                />
              </div>
            </div>
            <div className="mt-3 flex items-end justify-between gap-3">
              <div>
                <SectionLabel>recent build</SectionLabel>
                <p className="mt-1 text-[14px] font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">SerumUI</p>
                <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">Copy-paste components for the Blood language</p>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-zinc-400 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
            </div>
          </Link>

          <Link href="/playground/canvas" className="group relative block overflow-hidden rounded-[10px]">
            <div className="relative aspect-[16/10]">
              <Image
                src="/Playground/5.jpeg"
                alt="Moonlight over the sea and rocks at night"
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                sizes="(min-width: 768px) 300px, 90vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4">
                <div>
                  <p className="font-mono text-[8px] font-medium tracking-[0.18em] text-white/60">field capture</p>
                  <p className="mt-1 text-[14px] font-semibold tracking-tight text-white">Night watch</p>
                  <p className="mt-0.5 text-[11px] text-white/70">The quiet after the build</p>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-white/70 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
              </div>
            </div>
          </Link>
        </div>
      </div>

      {/* 03 / The shelf — one flat strip, no cards inside cards. */}
      <section aria-label="Currently doing" className="mt-12 border-t border-black/[0.08] pt-4 dark:border-white/[0.09]">
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
          <div>
            <SectionLabel>now / in progress</SectionLabel>
            <p className="mt-1 text-[15px] font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
              Currently doing.
            </p>
          </div>
          <Link
            href="/library"
            className="inline-flex items-center gap-1 rounded-full border border-black/[0.08] bg-white/55 px-3 py-1.5 font-mono text-[9px] tracking-[0.12em] text-zinc-500 transition-colors hover:border-black/15 hover:text-zinc-900 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-zinc-400 dark:hover:border-white/20 dark:hover:text-zinc-100"
          >
            LIBRARY
            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </div>
        <div className="divide-y divide-black/[0.07] dark:divide-white/[0.08]">
          <ShelfRow kind="reading" label="Reading" blurb="Books, notes, and the next one." />
        </div>
      </section>

      {/* The payoff — the field notebook, promoted from a pill button to a banner. */}
      <Link
        href="/playground/canvas"
        className="group mt-12 flex items-center justify-between gap-6 border-y border-black/[0.1] py-7 transition-colors hover:bg-black/[0.02] dark:border-white/[0.12] dark:hover:bg-white/[0.03]"
      >
        <div className="min-w-0">
          <SectionLabel>the field notebook / infinite desk</SectionLabel>
          <p className="mt-1.5 text-[22px] font-semibold leading-tight tracking-[-0.02em] text-zinc-950 dark:text-zinc-50 sm:text-[26px]">
            This page was only the shallow end.
          </p>
          <p className="mt-1 max-w-[460px] text-[13px] leading-relaxed text-zinc-500 dark:text-zinc-400">
            Drag the artifacts, draw on the board, earn stamps across the site — your
            arrangement saves, and a share link carries it anywhere.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <div className="hidden h-[64px] w-[52px] -rotate-6 overflow-hidden border-[3px] border-white bg-zinc-200 shadow-lg transition-transform duration-300 group-hover:-rotate-12 group-hover:-translate-y-1 dark:border-zinc-800 sm:block">
            <div className="relative h-full w-full">
              <Image src="/Playground/1.jpeg" alt="" fill className="object-cover" sizes="52px" />
            </div>
          </div>
          <div className="hidden h-[64px] w-[52px] rotate-3 overflow-hidden border-[3px] border-white bg-zinc-200 shadow-lg transition-transform duration-300 group-hover:rotate-6 group-hover:-translate-y-1 dark:border-zinc-800 sm:block">
            <div className="relative h-full w-full">
              <Image src="/Playground/5.jpeg" alt="" fill className="object-cover" sizes="52px" />
            </div>
          </div>
          <span className="grid h-11 w-11 place-items-center rounded-full border border-black/[0.1] transition-all duration-300 group-hover:border-orange-500/60 group-hover:bg-orange-500 group-hover:text-white dark:border-white/[0.15] dark:group-hover:border-orange-500 dark:group-hover:bg-orange-500">
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
      </Link>

      <div className="mt-6 flex justify-end font-mono text-[9px] tracking-[0.12em] text-zinc-400 dark:text-zinc-500">
        <span>RISHABH TRIPATHI / 2026</span>
      </div>
    </div>
  );
}
