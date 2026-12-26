"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Bookmark, ChevronLeft, ChevronRight, RotateCw } from "lucide-react";
import { getLibraryItems, type LibraryItem, type LibrarySection } from "@/data/libraryData";
import { playSound } from "@/lib/audio";

type FilterKey = "all" | LibrarySection;

const BOOKMARKS_KEY = "playground:reading-bookmarks:v1";

function loadBookmarks(): string[] {
  try {
    const raw = window.localStorage.getItem(BOOKMARKS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function saveBookmarks(slugs: string[]): void {
  try {
    window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(slugs));
  } catch {
    // Ignore storage errors.
  }
}

interface BookCoverProps {
  book: LibraryItem;
  size: "thumb" | "feature";
  flipped?: boolean;
}

function BookCover({ book, size, flipped = false }: Readonly<BookCoverProps>) {
  const isFeature = size === "feature";
  const dims = isFeature ? "h-[196px] w-[142px] sm:h-[214px] sm:w-[154px]" : "h-[132px] w-[96px]";

  return (
    <div className={`relative ${dims}`} style={{ perspective: 900 }}>
      {/* Stacked page edge thickness visible along the right side */}
      <div
        aria-hidden="true"
        className={`absolute inset-y-[3px] -right-[5px] rounded-r-[4px] border-y border-r border-black/15 bg-[repeating-linear-gradient(to_right,#efe9dc_0px,#efe9dc_1px,#e0d7c5_1px,#e0d7c5_2px)] dark:border-white/15 dark:bg-[repeating-linear-gradient(to_right,#2e2c29_0px,#2e2c29_1px,#22211f_1px,#22211f_2px)] ${
          isFeature ? "w-[7px]" : "w-[5px]"
        }`}
      />

      <div
        className="relative h-full w-full transition-transform duration-500 ease-out motion-reduce:transition-none"
        style={{
          transformStyle: "preserve-3d",
          transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
        }}
      >
        {/* Front cover */}
        <div
          className="absolute inset-0 overflow-hidden rounded-l-[3px] rounded-r-[6px] border border-black/[0.14] bg-zinc-900 shadow-[0_14px_26px_rgba(24,20,16,0.22)] dark:border-white/[0.14] dark:shadow-[0_14px_28px_rgba(0,0,0,0.52)]"
          style={{ backfaceVisibility: "hidden", backgroundImage: book.cover }}
        >
          {book.image ? (
            <Image
              src={book.image}
              alt={`${book.title} cover`}
              fill
              sizes={isFeature ? "160px" : "100px"}
              className="object-cover"
            />
          ) : (
            <div className="flex h-full flex-col justify-between p-3 text-white">
              <span className="font-mono text-[8px] tracking-[0.12em] text-white/85">
                {book.status.toUpperCase()}
              </span>
              <span className="text-[12px] font-semibold leading-tight">{book.title}</span>
            </div>
          )}
          {/* Subtle spine crease lighting */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-[10px] bg-gradient-to-r from-black/35 via-white/15 to-transparent"
          />
        </div>

        {/* Back cover (shown on flip) */}
        <div
          className={`absolute inset-0 flex flex-col justify-between overflow-hidden rounded-l-[6px] rounded-r-[3px] border border-black/[0.14] bg-[#f4efe4] p-3.5 text-[#2e2a25] shadow-[0_14px_26px_rgba(24,20,16,0.18)] dark:border-white/[0.14] dark:bg-[#1e1d1b] dark:text-zinc-200 ${flipped ? "" : "invisible"}`}
          style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[8px] tracking-[0.12em] text-[#7d391e] dark:text-[#e09d78]">
              {book.status.toLowerCase()}
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-zinc-400/60" aria-hidden="true" />
          </div>
          <p className="font-serif text-[12px] italic leading-relaxed">
            &ldquo;{book.note}&rdquo;
          </p>
          <p className="font-mono text-[8px] leading-tight tracking-[0.04em] text-zinc-700 dark:text-zinc-300">
            {book.subtitle}
          </p>
        </div>
      </div>
    </div>
  );
}

export function ReadingLab() {
  const allBooks = useMemo(() => getLibraryItems("reading"), []);
  const hasCompleted = allBooks.some((b) => b.section === "completed");

  const [filter, setFilter] = useState<FilterKey>("all");
  const [selectedSlug, setSelectedSlug] = useState<string>(allBooks[0]?.slug ?? "");
  const [flipped, setFlipped] = useState(false);
  const [bookmarks, setBookmarks] = useState<string[]>([]);

  useEffect(() => {
    const t = window.setTimeout(() => setBookmarks(loadBookmarks()), 0);
    return () => window.clearTimeout(t);
  }, []);

  const visibleBooks = useMemo(() => {
    if (filter === "all") return allBooks;
    return allBooks.filter((b) => b.section === filter);
  }, [allBooks, filter]);

  const activeIndex = Math.max(
    0,
    visibleBooks.findIndex((b) => b.slug === selectedSlug),
  );
  const activeBook = visibleBooks[activeIndex] ?? allBooks[0];
  const isBookmarked = activeBook ? bookmarks.includes(activeBook.slug) : false;

  const filters: { key: FilterKey; label: string }[] = [
    { key: "all", label: "All" },
    { key: "now", label: "Now" },
    { key: "next", label: "Next" },
    ...(hasCompleted ? [{ key: "completed" as const, label: "Done" }] : []),
  ];

  const selectBook = (slug: string) => {
    if (slug === selectedSlug) {
      setFlipped((prev) => !prev);
    } else {
      setSelectedSlug(slug);
      setFlipped(false);
    }
    void playSound("/sounds/click-003.mp3", { volume: 0.16, playbackRate: 1.05 }).catch(() => {});
  };

  const stepBook = (delta: number) => {
    if (visibleBooks.length <= 1) return;
    const nextIdx = (activeIndex + delta + visibleBooks.length) % visibleBooks.length;
    setSelectedSlug(visibleBooks[nextIdx].slug);
    setFlipped(false);
    void playSound("/sounds/click-003.mp3", { volume: 0.15 }).catch(() => {});
  };

  const toggleBookmark = () => {
    if (!activeBook) return;
    setBookmarks((prev) => {
      const next = prev.includes(activeBook.slug)
        ? prev.filter((s) => s !== activeBook.slug)
        : [...prev, activeBook.slug];
      saveBookmarks(next);
      return next;
    });
    void playSound("/sounds/pop.mp3", { volume: 0.16, playbackRate: isBookmarked ? 0.85 : 1.15 }).catch(
      () => {},
    );
  };

  if (!activeBook) return null;

  return (
    <div className="rounded-[12px] border border-black/[0.08] bg-[var(--surface-bg)] p-4 dark:border-white/[0.09] sm:p-6">
      {/* Filter strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5" role="group" aria-label="Filter books">
          {filters.map((item) => {
            const active = filter === item.key;
            return (
              <button
                key={item.key}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setFilter(item.key);
                  setFlipped(false);
                }}
                className={`rounded-full border px-2.5 py-1 font-mono text-[10px] tracking-[0.06em] transition-colors ${
                  active
                    ? "border-zinc-900 bg-zinc-900 font-medium text-zinc-50 dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950"
                    : "border-black/[0.1] text-zinc-600 hover:border-black/25 hover:text-zinc-900 dark:border-white/[0.1] dark:text-zinc-400 dark:hover:border-white/25 dark:hover:text-zinc-100"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <Link
          href="/library/reading"
          className="group inline-flex items-center gap-1 font-mono text-[10px] tracking-[0.06em] text-zinc-500 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          Full shelf
          <ArrowUpRight
            className="h-3 w-3 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      </div>

      {/* Interactive split: shelf lineup + featured flipping book */}
      <div className="mt-6 grid gap-7 md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] md:items-center">
        {/* Left: Dimensional mini shelf */}
        <div className="min-w-0">
          <div className="flex flex-wrap items-end justify-center gap-5 px-2 pb-4 pt-2 sm:justify-start">
            {visibleBooks.map((book) => {
              const isActive = book.slug === activeBook.slug;
              const isSaved = bookmarks.includes(book.slug);
              return (
                <button
                  key={book.slug}
                  type="button"
                  onClick={() => selectBook(book.slug)}
                  aria-pressed={isActive}
                  className={`group relative flex flex-col items-start transition-transform duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 motion-reduce:transition-none ${
                    isActive
                      ? "-translate-y-2 rotate-0 scale-[1.03]"
                      : "hover:-translate-y-1.5 hover:rotate-[-2deg]"
                  }`}
                >
                  <span className="sr-only">Select {book.title} — </span>
                  {isSaved ? (
                    <span
                      aria-hidden="true"
                      className="absolute -top-2 right-2.5 z-20 h-5 w-2.5 rounded-b-[2px] bg-[#8f4426] shadow-sm dark:bg-[#d08962]"
                    />
                  ) : null}
                  <span aria-hidden="true" className={isActive ? "" : "opacity-85 transition-opacity group-hover:opacity-100"}>
                    <BookCover book={book} size="thumb" />
                  </span>
                  <span className="mt-2.5 inline-flex items-center gap-1.5 font-mono text-[9px] tracking-[0.06em] text-zinc-600 dark:text-zinc-300">
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full ${
                        book.section === "now"
                          ? "bg-[#8f4426] dark:bg-[#d08962]"
                          : "bg-zinc-400/70 dark:bg-zinc-500"
                      }`}
                    />
                    {book.section === "now" ? "reading" : book.section === "completed" ? "done" : "next"}
                  </span>
                </button>
              );
            })}
          </div>
          {/* Shelf ledge rule */}
          <div
            aria-hidden="true"
            className="h-[2px] w-full rounded-full bg-gradient-to-r from-black/[0.16] via-black/[0.08] to-transparent dark:from-white/[0.2] dark:via-white/[0.09]"
          />
          <p className="mt-2 font-mono text-[9px] tracking-[0.06em] text-zinc-400 dark:text-zinc-500">
            click a cover to inspect · click again to flip
          </p>
        </div>

        {/* Right: Featured book + flip note */}
        <div className="flex min-w-0 flex-col items-center gap-5 border-t border-dashed border-black/[0.11] pt-6 dark:border-white/[0.11] sm:flex-row sm:items-start md:border-l md:border-t-0 md:pl-7 md:pt-0">
          <button
            type="button"
            onClick={() => {
              setFlipped((prev) => !prev);
              void playSound("/sounds/click-003.mp3", { volume: 0.16, playbackRate: 1.1 }).catch(
                () => {},
              );
            }}
            aria-label={flipped ? `Show front cover of ${activeBook.title}` : `Flip ${activeBook.title} to read note`}
            className="relative shrink-0 cursor-pointer transition-transform duration-300 hover:-translate-y-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500"
          >
            {isBookmarked ? (
              <span
                aria-hidden="true"
                className="absolute -top-2.5 right-3.5 z-20 h-6 w-3 rounded-b-[2px] bg-[#8f4426] shadow-sm dark:bg-[#d08962]"
              />
            ) : null}
            <span aria-hidden="true">
              <BookCover book={activeBook} size="feature" flipped={flipped} />
            </span>
          </button>

          <div className="flex min-w-0 flex-1 flex-col space-y-3 text-center sm:text-left">
            <div>
              <p className="inline-flex items-center gap-1.5 font-mono text-[9px] tracking-[0.1em] text-zinc-500 dark:text-zinc-400">
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full ${
                    activeBook.section === "now"
                      ? "bg-[#8f4426] dark:bg-[#d08962]"
                      : "bg-zinc-400/70"
                  }`}
                />
                {activeBook.meta.toLowerCase()}
              </p>
              <h3 className="mt-1.5 font-serif text-[21px] font-normal leading-[1.15] tracking-[-0.015em] text-zinc-900 dark:text-zinc-50">
                {activeBook.title}
              </h3>
              <p className="mt-1 text-[12px] text-zinc-500 dark:text-zinc-400">
                {activeBook.subtitle}
              </p>
            </div>

            <p className="text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-300">
              {activeBook.note}
            </p>

            {/* Controls */}
            <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1 sm:justify-start">
              <button
                type="button"
                onClick={() => {
                  setFlipped((prev) => !prev);
                  void playSound("/sounds/click-003.mp3", { volume: 0.16, playbackRate: 1.1 }).catch(
                    () => {},
                  );
                }}
                className="inline-flex items-center gap-1 rounded-full border border-black/[0.11] px-2.5 py-1 font-mono text-[10px] tracking-[0.05em] text-zinc-700 transition-colors hover:border-black/30 hover:text-zinc-950 dark:border-white/[0.11] dark:text-zinc-300 dark:hover:border-white/30"
              >
                <RotateCw className="h-3 w-3" aria-hidden="true" />
                {flipped ? "Front" : "Flip"}
              </button>

              <button
                type="button"
                onClick={toggleBookmark}
                aria-pressed={isBookmarked}
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-mono text-[10px] tracking-[0.05em] transition-colors ${
                  isBookmarked
                    ? "border-[#8f4426]/60 bg-[#8f4426]/10 text-[#8f4426] dark:border-[#d08962]/60 dark:bg-[#d08962]/15 dark:text-[#d08962]"
                    : "border-black/[0.11] text-zinc-600 hover:border-black/30 hover:text-zinc-950 dark:border-white/[0.11] dark:text-zinc-300 dark:hover:border-white/30"
                }`}
              >
                <Bookmark
                  className={`h-3 w-3 ${isBookmarked ? "fill-current" : ""}`}
                  aria-hidden="true"
                />
                {isBookmarked ? "Saved" : "Save"}
              </button>

              {visibleBooks.length > 1 ? (
                <div className="inline-flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => stepBook(-1)}
                    aria-label="Previous book"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-black/[0.11] text-zinc-600 transition-colors hover:border-black/30 hover:text-zinc-950 dark:border-white/[0.11] dark:text-zinc-300 dark:hover:border-white/30"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepBook(1)}
                    aria-label="Next book"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-black/[0.11] text-zinc-600 transition-colors hover:border-black/30 hover:text-zinc-950 dark:border-white/[0.11] dark:text-zinc-300 dark:hover:border-white/30"
                  >
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              ) : null}
            </div>

            <div className="pt-0.5">
              <Link
                href={`/library/reading/${activeBook.slug}`}
                className="group inline-flex items-center gap-1 font-mono text-[10px] font-medium tracking-[0.06em] text-zinc-800 transition-colors hover:text-[#8f4426] dark:text-zinc-200 dark:hover:text-[#d08962]"
              >
                Open book page
                <ArrowUpRight
                  className="h-3 w-3 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
