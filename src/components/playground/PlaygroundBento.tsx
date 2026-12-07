import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, ArrowUpRight, Sparkles } from "lucide-react";
import { BranchOutCard, StampBento } from "@/components/playground/PlaygroundInteractiveCards";

function BentoCard({
  children,
  className = "",
  href,
}: Readonly<{ children: ReactNode; className?: string; href?: string }>) {
  const classes = `group relative flex flex-col overflow-hidden rounded-[22px] border border-black/[0.06] bg-white/60 p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-0.5 hover:border-black/15 hover:shadow-[0_16px_40px_rgba(32,26,21,0.08)] dark:border-white/[0.08] dark:bg-white/[0.03] dark:hover:border-white/[0.16] dark:hover:shadow-[0_18px_44px_rgba(0,0,0,0.28)] ${className}`;

  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  return <div className={classes}>{children}</div>;
}

function CardLabel({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <p className="font-mono text-[9px] font-medium tracking-[0.16em] text-zinc-400 dark:text-zinc-500">
      {children}
    </p>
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
        <Link
          href="/playground/canvas"
          className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] bg-white/55 px-3 py-1.5 font-mono text-[9px] tracking-[0.12em] text-zinc-500 transition-colors hover:border-black/15 hover:text-zinc-900 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-zinc-400 dark:hover:border-white/20 dark:hover:text-zinc-100"
        >
          OPEN CANVAS
          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
        </Link>
      </div>

      <header className="mt-10">
        <p className="font-mono text-[10px] font-medium tracking-[0.2em] text-zinc-400 dark:text-zinc-500">
          playground / off the clock
        </p>
        <h1 className="mt-3 max-w-[700px] text-[34px] font-semibold leading-[1.02] tracking-[-0.045em] text-zinc-950 dark:text-zinc-50 sm:text-[48px]">
          Small experiments, side quests, and the occasional detour.
        </h1>
        <p className="mt-4 max-w-[570px] text-[14px] leading-relaxed text-zinc-600 dark:text-zinc-400">
          A bento of things I make when I&apos;m not shipping. Some are interactive, some are just evidence of curiosity.
        </p>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-3 md:grid-cols-3">
        <BentoCard href="/playground/canvas" className="min-h-[440px] md:col-span-2 md:row-span-2 md:min-h-[516px]">
          <div className="relative min-h-[300px] flex-1 overflow-hidden rounded-[16px] bg-[#efe6d8] dark:bg-[#151311]">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_80%,rgba(214,190,160,.32),transparent_58%)]" />
            <div className="absolute left-[7%] top-[13%] h-[58%] w-[37%] -rotate-6 overflow-hidden rounded-lg border-4 border-white/90 shadow-2xl transition-transform duration-500 group-hover:-translate-y-1 group-hover:-rotate-8 dark:border-zinc-800">
              <Image src="/Playground/1.jpeg" alt="Green hills and a lake seen from a mountain viewpoint" fill className="object-cover" sizes="(min-width: 768px) 220px, 42vw" />
            </div>
            <div className="absolute left-[31%] top-[27%] h-[55%] w-[35%] rotate-2 overflow-hidden rounded-lg border-4 border-white/90 shadow-2xl transition-transform duration-500 group-hover:-translate-y-2 group-hover:rotate-3 dark:border-zinc-800">
              <Image src="/Playground/2.jpeg" alt="Rishabh seated on a rock during a hike" fill className="object-cover" sizes="(min-width: 768px) 210px, 40vw" />
            </div>
            <div className="absolute left-[57%] top-[10%] h-[50%] w-[32%] -rotate-3 overflow-hidden rounded-lg border-4 border-white/90 shadow-2xl transition-transform duration-500 group-hover:-translate-y-1 group-hover:-rotate-5 dark:border-zinc-800">
              <Image src="/Playground/3.jpeg" alt="Personal field photograph from the playground collection" fill className="object-cover" sizes="(min-width: 768px) 190px, 36vw" />
            </div>
            <span className="absolute bottom-3 left-3 rounded-full border border-black/[0.08] bg-white/70 px-2 py-0.5 font-mono text-[8px] tracking-[0.14em] text-zinc-500 dark:border-white/[0.1] dark:bg-black/40 dark:text-zinc-300">
              FIELD NOTES / 07
            </span>
          </div>

          <div className="mt-4 flex items-end justify-between gap-4">
            <div>
              <p className="text-[16px] font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                Outside the editor
              </p>
              <p className="mt-1 text-[12px] text-zinc-500 dark:text-zinc-400">
                7 pieces · mountains, hikes, small detours
              </p>
            </div>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-zinc-400 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
          </div>
        </BentoCard>

        <BentoCard href="/projects/tessera" className="min-h-[250px]">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[14px] bg-zinc-100 dark:bg-zinc-900">
            <Image
              src="/project-image/Tessera-home.png"
              alt="Tessera offline file search"
              fill
              className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
              sizes="(min-width: 768px) 260px, 90vw"
            />
          </div>
          <div className="mt-3 flex items-end justify-between gap-3">
            <div>
              <CardLabel>recent build</CardLabel>
              <p className="mt-1 text-[14px] font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                Tessera
              </p>
              <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                Offline search for everything on your PC
              </p>
            </div>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-zinc-400 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
          </div>
        </BentoCard>

        <BentoCard href="/playground/canvas" className="min-h-[250px]">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[14px] bg-zinc-100 dark:bg-zinc-900">
            <Image
              src="/Playground/5.jpeg"
              alt="Moonlight over the sea and rocks at night"
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              sizes="(min-width: 768px) 260px, 90vw"
            />
          </div>
          <div className="mt-3 flex items-end justify-between gap-3">
            <div>
              <CardLabel>field capture</CardLabel>
              <p className="mt-1 text-[14px] font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                Night watch
              </p>
              <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                The quiet after the build
              </p>
            </div>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-zinc-400 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
          </div>
        </BentoCard>

        <BentoCard href="/blogs/ready-for-open-source" className="min-h-[280px] md:col-span-2">
          <div className="flex h-full flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div className="max-w-[470px]">
              <CardLabel>weekly note / 024</CardLabel>
              <p className="mt-3 text-[20px] font-medium leading-snug tracking-[-0.02em] text-zinc-950 dark:text-zinc-50 sm:text-[23px]">
                &ldquo;Open source is not just code. It&apos;s communication, community, and trust.&rdquo;
              </p>
              <p className="mt-3 text-[11px] text-zinc-500 dark:text-zinc-400">
                From &ldquo;Ready for open source&rdquo; · Nov 2026
              </p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
              Read the note
              <ArrowUpRight className="h-3 w-3 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
          </div>
        </BentoCard>

        <BentoCard className="min-h-[280px]">
          <StampBento />
        </BentoCard>

        <BentoCard className="min-h-[250px] md:col-span-3">
          <BranchOutCard />
        </BentoCard>
      </div>

      <div className="mt-6 flex items-center justify-between gap-3 font-mono text-[9px] tracking-[0.12em] text-zinc-400 dark:text-zinc-500">
        <span className="inline-flex items-center gap-1.5">
          <Sparkles className="h-3 w-3" aria-hidden="true" />
          MADE FOR THE DETOURS
        </span>
        <span>RISHABH TRIPATHI / 2026</span>
      </div>
    </div>
  );
}
