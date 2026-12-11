"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeft, ArrowUpRight, Search } from "lucide-react";
import { TopControls } from "@/components/TopControls";
import {
  getLibraryItems,
  type LibraryItem,
  type LibraryKind,
  type LibrarySection,
} from "@/data/libraryData";

const COPY: Record<
  LibraryKind,
  {
    title: string;
    description: string;
    sections: Array<{ key: LibrarySection; label: string }>;
    other: { href: string; label: string };
  }
> = {
  reading: {
    title: "Reading.",
    description:
      "What I'm reading now, what's finished, and what's next on the shelf.",
    sections: [
      { key: "now", label: "Reading now" },
      { key: "completed", label: "Completed" },
      { key: "next", label: "Next on the shelf" },
    ],
    other: { href: "/library/watching", label: "Watching shelf" },
  },
  watching: {
    title: "Watching.",
    description:
      "What's on screen now, what's finished, and what's next in the queue.",
    sections: [
      { key: "now", label: "Watching now" },
      { key: "completed", label: "Completed" },
      { key: "next", label: "Next on the shelf" },
    ],
    other: { href: "/library/reading", label: "Reading shelf" },
  },
};

function ShelfCard({ item, index }: Readonly<{ item: LibraryItem; index: number }>) {
  return (
    <Link
      href={`/library/${item.kind}/${item.slug}`}
      className="group block min-w-0"
    >
      <div
        className="relative aspect-[3/4] overflow-hidden rounded-[14px] border border-black/[0.08] bg-zinc-900 shadow-[0_12px_30px_rgba(0,0,0,0.18)] transition-transform duration-300 group-hover:-translate-y-1 dark:border-white/[0.08]"
        style={{ backgroundImage: item.cover }}
      >
        {item.image ? (
          <Image
            src={item.image}
            alt={`${item.title} cover`}
            fill
            sizes="(min-width: 1024px) 260px, (min-width: 640px) 30vw, 45vw"
            className="object-cover"
          />
        ) : (
          <>
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-25 [background-image:radial-gradient(circle,rgba(255,255,255,.28)_1px,transparent_1px)] [background-size:12px_12px]"
            />
            <span
              aria-hidden="true"
              className="absolute right-2 top-1/2 -translate-y-1/2 font-mono text-[58px] font-semibold leading-none text-white/[0.07]"
            >
              {String(index + 1).padStart(2, "0")}
            </span>
          </>
        )}

        {!item.image ? (
          <>
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/45 to-transparent"
            />
            <span className="absolute left-2.5 top-2.5 rounded-full bg-black/45 px-1.5 py-0.5 font-mono text-[8px] tracking-[0.12em] text-white/80 backdrop-blur-sm">
              {item.status.toUpperCase()}
            </span>
          </>
        ) : null}

        {!item.image ? (
          <div className="absolute inset-x-3 bottom-3">
            <p className="text-[15px] font-semibold leading-[1.05] tracking-tight text-white">
              {item.title}
            </p>
            <p className="mt-1 font-mono text-[8px] tracking-[0.1em] text-white/55">
              {item.subtitle.toUpperCase()}
            </p>
          </div>
        ) : null}

        <ArrowUpRight
          aria-hidden="true"
          className="absolute bottom-3 right-3 h-3.5 w-3.5 text-white/60 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
        />
      </div>

      <p className="mt-2 text-[12px] font-medium leading-snug text-zinc-800 dark:text-zinc-200">
        {item.title}
      </p>
      <p className="mt-0.5 font-mono text-[9px] tracking-[0.08em] text-zinc-400 dark:text-zinc-500">
        {item.subtitle.toUpperCase()}
      </p>
    </Link>
  );
}

function ShelfSection({
  label,
  items,
}: Readonly<{ label: string; items: LibraryItem[] }>) {
  return (
    <section className="mt-10">
      <div className="flex items-end justify-between gap-3">
        <h2 className="text-[20px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
          {label}
        </h2>
        <span className="font-mono text-[9px] tracking-[0.1em] text-zinc-400 dark:text-zinc-500">
          {items.length} {items.length === 1 ? "TITLE" : "TITLES"}
        </span>
      </div>

      {items.length > 0 ? (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((item, index) => (
            <ShelfCard key={item.slug} item={item} index={index} />
          ))}
        </div>
      ) : (
        <div className="mt-4 rounded-xl border border-dashed border-black/[0.1] px-4 py-8 text-center dark:border-white/[0.12]">
          <p className="text-[12px] text-zinc-400 dark:text-zinc-500">
            Nothing here yet.
          </p>
        </div>
      )}
    </section>
  );
}

export function ShelfPage({ kind }: Readonly<{ kind: LibraryKind }>) {
  const [query, setQuery] = useState("");
  const copy = COPY[kind];

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return getLibraryItems(kind);
    return getLibraryItems(kind).filter((item) =>
      `${item.title} ${item.subtitle} ${item.meta}`
        .toLowerCase()
        .includes(term),
    );
  }, [kind, query]);

  return (
    <main id="main-content" className="page-column min-h-screen px-4 pb-20 pt-8">
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/library"
          className="group inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.12em] text-zinc-500 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          <ArrowLeft
            className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5"
            aria-hidden="true"
          />
          LIBRARY
        </Link>
        <TopControls />
      </div>

      <header className="mt-14 max-w-[680px]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-mono text-[10px] font-medium tracking-[0.2em] text-zinc-400 dark:text-zinc-500">
            library / {kind}
          </p>
          <Link
            href={copy.other.href}
            className="inline-flex items-center gap-1 font-mono text-[9px] tracking-[0.1em] text-zinc-400 transition-colors hover:text-zinc-800 dark:text-zinc-500 dark:hover:text-zinc-200"
          >
            {copy.other.label.toUpperCase()}
            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </div>
        <h1 className="mt-3 text-[36px] font-semibold leading-[1.02] tracking-[-0.045em] text-zinc-950 dark:text-zinc-50 sm:text-[50px]">
          {copy.title}
        </h1>
        <p className="mt-4 max-w-[540px] text-[14px] leading-relaxed text-zinc-600 dark:text-zinc-400">
          {copy.description}
        </p>
      </header>

      <label className="mt-8 flex max-w-[460px] items-center gap-2 rounded-xl border border-black/[0.08] bg-white/55 px-3 py-2.5 text-zinc-500 transition-colors focus-within:border-black/20 dark:border-white/[0.1] dark:bg-white/[0.03] dark:text-zinc-400 dark:focus-within:border-white/20">
        <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={`Search ${kind}`}
          aria-label={`Search ${kind}`}
          className="w-full bg-transparent text-[13px] text-zinc-800 outline-none placeholder:text-zinc-400 dark:text-zinc-100"
        />
        <span className="shrink-0 font-mono text-[9px] tracking-[0.1em]">
          {visible.length} ITEMS
        </span>
      </label>

      {copy.sections.map((section) => (
        <ShelfSection
          key={section.key}
          label={section.label}
          items={visible.filter((item) => item.section === section.key)}
        />
      ))}

      {visible.length === 0 ? (
        <p className="mt-16 text-center text-[13px] text-zinc-400">
          Nothing matches that search.
        </p>
      ) : null}
    </main>
  );
}
