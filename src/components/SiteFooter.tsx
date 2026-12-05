"use client";

import Image from "next/image";
import Link from "next/link";
import { Check, Copy, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

const EMAIL = "rishabh.j.tripathi2903@gmail.com";

const FRIENDS = [
  { login: "poteto", label: "poteto" },
  { login: "Rakshi2609", label: "rakshi" },
  { login: "tanushbhootra576", label: "tanush" },
  { login: "0day-Ashish", label: "ashish" },
  { login: "Somil450", label: "somil" },
  { login: "saumyadebug", label: "saumya" },
  { login: "piyushdotcomm", label: "piyush" },
  { login: "VedantGupta19402", label: "vedant" },
] as const;

const DOCK_LINKS = [
  { label: "Home", href: "/" },
  { label: "Projects", href: "/projects" },
  { label: "Writing", href: "/blogs" },
  { label: "Contact", href: "/contact" },
] as const;

const HOVER_LINK =
  "inline-flex min-h-6 items-center transition-colors duration-150 hover:text-zinc-900 dark:hover:text-zinc-200";

function isTypingTarget(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      target.tagName === "INPUT" ||
      target.tagName === "TEXTAREA" ||
      target.tagName === "SELECT")
  );
}

export function SiteFooter() {
  const [copied, setCopied] = useState(false);
  const [dockOpen, setDockOpen] = useState(false);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "/" && !isTypingTarget(event.target)) {
        event.preventDefault();
        setDockOpen(true);
      }
      if (event.key === "Escape") setDockOpen(false);
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const copyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard permission can be denied; the mailto link still works.
    }
  }, []);

  return (
    <>
      <footer className="page-column flex flex-col gap-5 px-4 pb-24 pt-2 text-[13px] text-zinc-500 dark:text-zinc-500 md:pb-6">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <div className="flex items-center gap-3">
            <span
              aria-label="Rishabh Tripathi signature"
              className="text-[22px] italic leading-none tracking-tight text-zinc-700 dark:text-zinc-300"
              style={{
                fontFamily: '"Snell Roundhand", "Brush Script MT", "Segoe Script", cursive',
              }}
            >
              rishabh
            </span>
            <span>© 2026 Rishabh Tripathi</span>
          </div>

          <button
            type="button"
            onClick={() => setDockOpen(true)}
            className="hidden items-center gap-1.5 transition-colors duration-150 hover:text-zinc-900 dark:hover:text-zinc-200 md:flex"
          >
            Press
            <kbd className="flex h-5 items-center rounded-[6px] bg-zinc-200/70 px-1.5 font-mono text-[11px] leading-none text-zinc-600 dark:bg-white/[0.08] dark:text-zinc-400">
              /
            </kbd>
            to open the dock
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <div className="flex items-center gap-2.5">
            <span>Friends</span>
            <div className="flex -space-x-1">
              {FRIENDS.map((friend) => (
                <a
                  key={friend.login}
                  href={`https://github.com/${friend.login}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={friend.label}
                  className="group relative block size-7 rounded-full bg-zinc-200 ring-2 ring-[#fbfaf9] transition-transform duration-150 ease-out hover:z-10 hover:-translate-y-0.5 focus-visible:z-10 motion-reduce:transform-none dark:bg-zinc-800 dark:ring-[var(--page-bg)]"
                >
                  <Image
                    src={`https://github.com/${friend.login}.png?size=64`}
                    alt=""
                    width={28}
                    height={28}
                    unoptimized
                    className="size-full rounded-full object-cover"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap rounded-md bg-zinc-900 px-2 py-1 font-mono text-[11px] text-white opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 dark:bg-zinc-100 dark:text-zinc-900"
                  >
                    {friend.label}
                  </span>
                </a>
              ))}
            </div>
          </div>

          <nav aria-label="Footer links" className="flex items-center gap-2.5">
            <Link href="/projects" className={HOVER_LINK}>Projects</Link>
            <Link href="/blogs" className={HOVER_LINK}>Writing</Link>
            <Link href="/resume" className={HOVER_LINK}>Resume</Link>
          </nav>

          <div className="flex items-center gap-4 sm:ml-auto">
            <span className="flex items-center gap-1">
              <a href={`mailto:${EMAIL}`} className={HOVER_LINK}>Email</a>
              <button
                type="button"
                onClick={copyEmail}
                aria-label="Copy email address"
                className="grid size-6 place-items-center rounded-md transition-colors duration-150 hover:text-zinc-900 dark:hover:text-zinc-200"
              >
                {copied ? (
                  <Check className="size-3.5 text-emerald-500 dark:text-emerald-400" aria-hidden="true" />
                ) : (
                  <Copy className="size-3.5" aria-hidden="true" />
                )}
                <span className="sr-only" aria-live="polite">
                  {copied ? "Email copied" : ""}
                </span>
              </button>
            </span>
            <Link href="/contact" className={HOVER_LINK}>Contact</Link>
          </div>
        </div>
      </footer>

      {dockOpen ? (
        <div
          role="dialog"
          aria-label="Quick links"
          className="fixed bottom-20 left-1/2 z-[70] flex -translate-x-1/2 items-center gap-1 rounded-2xl border border-black/10 bg-white/95 p-1.5 shadow-xl backdrop-blur-md dark:border-white/10 dark:bg-[#171717]/95 md:bottom-6"
        >
          {DOCK_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setDockOpen(false)}
              className="rounded-lg px-3 py-1.5 text-[12px] text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/[0.06] dark:hover:text-zinc-100"
            >
              {item.label}
            </Link>
          ))}
          <button
            type="button"
            aria-label="Close dock"
            onClick={() => setDockOpen(false)}
            className="grid size-7 place-items-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-white/[0.06] dark:hover:text-zinc-100"
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </>
  );
}
