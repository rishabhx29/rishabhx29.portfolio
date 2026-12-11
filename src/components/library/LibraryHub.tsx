import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { TopControls } from "@/components/TopControls";
import { ShelfPreview } from "@/components/library/ShelfPreview";

export function LibraryHub() {
  return (
    <main id="main-content" className="page-column min-h-screen px-4 pb-20 pt-8">
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/playground"
          className="group inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.12em] text-zinc-500 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          <ArrowLeft
            className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5"
            aria-hidden="true"
          />
          PLAYGROUND
        </Link>
        <TopControls />
      </div>

      <header className="mt-14 max-w-[680px]">
        <p className="font-mono text-[10px] font-medium tracking-[0.2em] text-zinc-400 dark:text-zinc-500">
          library / off-screen
        </p>
        <h1 className="mt-3 text-[36px] font-semibold leading-[1.02] tracking-[-0.045em] text-zinc-950 dark:text-zinc-50 sm:text-[50px]">
          Library.
        </h1>
        <p className="mt-4 max-w-[540px] text-[14px] leading-relaxed text-zinc-600 dark:text-zinc-400">
          Two shelves: what I&apos;m reading and what I&apos;m watching. Hover
          to pull one out.
        </p>
      </header>

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        <ShelfPreview
          kind="reading"
          label="Reading."
          description="Now, completed, and next on the shelf."
          href="/library/reading"
          size="large"
        />
        <ShelfPreview
          kind="watching"
          label="Watching."
          description="On screen, completed, and next in the queue."
          href="/library/watching"
          size="large"
        />
      </div>
    </main>
  );
}
