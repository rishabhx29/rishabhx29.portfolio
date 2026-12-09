"use client";

import Image from "next/image";
import Link from "next/link";
import { Check, Copy, X } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

const EMAIL = "rishabh.j.tripathi2903@gmail.com";

const FRIENDS = [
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

function subscribeScroll(callback: () => void) {
  window.addEventListener("scroll", callback, { passive: true });
  window.addEventListener("resize", callback);
  return () => {
    window.removeEventListener("scroll", callback);
    window.removeEventListener("resize", callback);
  };
}

function getScrollSnapshot() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  if (max <= 0) return 0;
  return Math.min(1, Math.max(0, window.scrollY / max));
}

function getServerScrollSnapshot() {
  return 0;
}

export function SiteFooter() {
  const [copied, setCopied] = useState(false);
  const [dockOpen, setDockOpen] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const scrollProgress = useSyncExternalStore(
    subscribeScroll,
    getScrollSnapshot,
    getServerScrollSnapshot,
  );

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

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const copyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard permission can be denied; the mailto link still works.
    }
  }, []);

  const scrollToTop = useCallback(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  }, []);

  return (
    <>
      <footer className="page-column flex flex-col gap-5 px-4 pb-8 pt-8 text-[13px] text-zinc-500 dark:text-zinc-500 md:pb-6 md:pt-10">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              className="group relative block"
            >
              <span
                aria-hidden="true"
                className={`block text-[22px] italic leading-none tracking-tight text-zinc-700 transition-colors duration-150 group-hover:text-zinc-900 dark:text-zinc-300 dark:group-hover:text-zinc-100 ${
                  copied ? "text-zinc-900 dark:text-zinc-100" : ""
                }`}
                style={{
                  fontFamily: '"Snell Roundhand", "Brush Script MT", "Segoe Script", cursive',
                }}
              >
                rishabh
              </span>
              <span
                aria-hidden="true"
                className="absolute -bottom-1 left-0 h-px w-full origin-left bg-current opacity-40"
                style={{ transform: `scaleX(${scrollProgress})` }}
              />
              {copied ? (
                <span
                  aria-hidden="true"
                  className="absolute -bottom-1 left-0 h-[2px] w-full origin-left animate-[footer-scribble_700ms_ease-out_both] bg-current motion-reduce:animate-none"
                />
              ) : null}
              <span className="pointer-events-none absolute -top-5 left-0 whitespace-nowrap font-mono text-[10px] text-zinc-500 opacity-0 transition-opacity duration-150 group-hover:opacity-100 dark:text-zinc-400">
                back to top ↑
              </span>
            </button>
            <span>© 2026 Rishabh Tripathi</span>
          </div>

          <Link
            href="/contact"
            className="group inline-flex items-center gap-2 text-[11px] text-zinc-500 transition-colors duration-150 hover:text-zinc-800 dark:text-zinc-500 dark:hover:text-zinc-200"
          >
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#b98d5f]/60 motion-reduce:animate-none dark:bg-[#d6bea0]/60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#b98d5f] dark:bg-[#d6bea0]" />
            </span>
            <span>open to interesting work</span>
            <span className="max-w-0 overflow-hidden whitespace-nowrap opacity-0 transition-all duration-200 group-hover:max-w-[150px] group-hover:opacity-100 group-focus-visible:max-w-[150px] group-focus-visible:opacity-100">
              · prefer a short note →
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setDockOpen(true)}
            className={`hidden items-center gap-1.5 transition-all duration-150 hover:text-zinc-900 dark:hover:text-zinc-200 md:flex ${
              copied ? "pointer-events-none opacity-0" : "opacity-100"
            }`}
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
                  className="group relative block size-7 rounded-full bg-zinc-200 ring-2 ring-[var(--page-bg)] transition-transform duration-150 ease-out hover:z-10 hover:-translate-y-0.5 focus-visible:z-10 motion-reduce:transform-none dark:bg-zinc-800 dark:ring-[var(--page-bg)]"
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
            <Link href="/resume" className={HOVER_LINK}>Resume</Link>
          </nav>

          <div className="flex items-center gap-4 sm:ml-auto">
            <span className="relative flex items-center gap-1">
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
              </button>
              <span className="sr-only" aria-live="polite">
                {copied ? "Email copied" : ""}
              </span>
              {copied ? (
                <span
                  role="status"
                  className="absolute bottom-full left-0 z-10 mb-2 animate-[footer-note-mobile_240ms_ease-out_both] whitespace-nowrap rounded-md border border-black/[0.08] bg-[var(--surface-bg)] px-2 py-1 font-mono text-[10px] text-zinc-700 shadow-[0_6px_18px_rgba(60,45,30,0.12)] motion-reduce:animate-none sm:left-1/2 sm:animate-[footer-note-in_240ms_ease-out_both] dark:border-white/[0.12] dark:text-zinc-200 dark:shadow-[0_6px_18px_rgba(0,0,0,0.35)]"
                >
                  copied — go say hi
                  <span className="absolute -bottom-[5px] left-3 h-2 w-2 rotate-45 border-b border-r border-black/[0.08] bg-[var(--surface-bg)] dark:border-white/[0.12] sm:left-1/2 sm:-translate-x-1/2" />
                </span>
              ) : null}
            </span>
            <Link href="/contact" className={HOVER_LINK}>Contact</Link>
          </div>
        </div>
      </footer>

      {dockOpen ? (
        <div
          role="dialog"
          aria-label="Quick links"
          className="fixed bottom-6 left-1/2 z-[70] flex -translate-x-1/2 items-center gap-1 rounded-2xl border border-black/10 bg-white/95 p-1.5 shadow-xl backdrop-blur-md dark:border-white/10 dark:bg-[#171717]/95"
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
