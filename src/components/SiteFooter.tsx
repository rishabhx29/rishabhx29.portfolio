"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Copy, X } from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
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

type Command = {
  id: string;
  label: string;
  hint?: string;
  keywords: string;
  href?: string;
  action?: "copy-email" | "theme" | "top";
};

const COMMANDS: Command[] = [
  { id: "home", label: "Home", hint: "/", href: "/", keywords: "home root landing" },
  { id: "projects", label: "Projects", hint: "work", href: "/projects", keywords: "projects work builds" },
  { id: "experience", label: "Experience", href: "/experience", keywords: "experience work jobs" },
  { id: "blogs", label: "Writing", href: "/blogs", keywords: "blogs writing notes" },
  { id: "resume", label: "Resume", href: "/resume", keywords: "resume cv" },
  { id: "contact", label: "Contact", href: "/contact", keywords: "contact say hi email" },
  { id: "playground", label: "Playground", href: "/playground", keywords: "playground toys stamps board" },
  { id: "copy-email", label: "Copy email", action: "copy-email", keywords: "email copy address" },
  { id: "theme", label: "Toggle theme", action: "theme", keywords: "theme dark light" },
  { id: "top", label: "Back to top", action: "top", keywords: "top scroll up" },
];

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
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [dockOpen, setDockOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const copyTimerRef = useRef<number | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const commandRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const scrollProgress = useSyncExternalStore(
    subscribeScroll,
    getScrollSnapshot,
    getServerScrollSnapshot,
  );

  const filteredCommands = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return COMMANDS;
    return COMMANDS.filter((command) =>
      `${command.label} ${command.keywords}`.toLowerCase().includes(term),
    );
  }, [query]);

  const closeDock = useCallback(() => {
    setDockOpen(false);
    setQuery("");
    setActiveIndex(0);
  }, []);

  const openDock = useCallback(() => {
    setQuery("");
    setActiveIndex(0);
    setDockOpen(true);
  }, []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "/" && !isTypingTarget(event.target)) {
        event.preventDefault();
        openDock();
      }
      if (event.key === "Escape") closeDock();
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [closeDock, openDock]);

  useEffect(() => {
    if (!dockOpen) return;
    inputRef.current?.focus();
  }, [dockOpen]);

  useEffect(() => {
    commandRefs.current[activeIndex]?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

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

  const runCommand = useCallback(
    async (command: Command) => {
      closeDock();
      if (command.href) {
        router.push(command.href);
        return;
      }
      if (command.action === "copy-email") {
        await copyEmail();
        return;
      }
      if (command.action === "theme") {
        document
          .querySelector<HTMLButtonElement>("[data-command-theme-toggle]")
          ?.click();
        return;
      }
      if (command.action === "top") {
        scrollToTop();
      }
    },
    [closeDock, copyEmail, router, scrollToTop],
  );

  const onSearchKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        if (filteredCommands.length) {
          setActiveIndex((current) => (current + 1) % filteredCommands.length);
        }
        return;
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        if (filteredCommands.length) {
          setActiveIndex((current) =>
            current === 0 ? filteredCommands.length - 1 : current - 1,
          );
        }
        return;
      }
      if (event.key === "Enter") {
        event.preventDefault();
        const command = filteredCommands[activeIndex];
        if (command) void runCommand(command);
        return;
      }
      if (event.key === "Escape") {
        event.preventDefault();
        closeDock();
      }
    },
    [activeIndex, closeDock, filteredCommands, runCommand],
  );

  return (
    <>
      <footer className="page-column flex flex-col gap-5 px-4 pb-8 pt-8 text-[13px] text-zinc-500 dark:text-zinc-500 md:pb-6 md:pt-10">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="rishabh — Back to top"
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
            className="group inline-flex items-center gap-2 rounded-full border border-[#b98d5f]/40 bg-[#b98d5f]/[0.09] px-2.5 py-1 text-[11px] font-medium text-[#6b4a2b] shadow-[0_2px_10px_rgba(105,70,35,0.08)] transition-all duration-200 hover:border-[#b98d5f]/70 hover:bg-[#b98d5f]/[0.16] dark:border-[#d6bea0]/25 dark:bg-[#d6bea0]/[0.06] dark:text-[#e3d1b8] dark:shadow-[0_2px_10px_rgba(0,0,0,0.2)] dark:hover:border-[#d6bea0]/45 dark:hover:bg-[#d6bea0]/[0.1]"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#b98d5f]/70 motion-reduce:animate-none dark:bg-[#d6bea0]/70" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#b98d5f] dark:bg-[#d6bea0]" />
            </span>
            <span>open to interesting work</span>
            <span className="max-w-0 overflow-hidden whitespace-nowrap opacity-0 transition-all duration-200 group-hover:max-w-[150px] group-hover:opacity-100 group-focus-visible:max-w-[150px] group-focus-visible:opacity-100">
              · prefer a short note →
            </span>
          </Link>

          <button
            type="button"
            onClick={openDock}
            className={`hidden items-center gap-1.5 transition-all duration-150 hover:text-zinc-900 dark:hover:text-zinc-200 md:flex ${
              copied ? "pointer-events-none opacity-0" : "opacity-100"
            }`}
          >
            Press
            <kbd className="flex h-5 items-center rounded-[5px] border border-black/[0.08] bg-[#ebe5da] px-1.5 font-mono text-[11px] leading-none text-zinc-700 dark:border-white/[0.08] dark:bg-white/[0.08] dark:text-zinc-400">
              /
            </kbd>
            to open command bar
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
                  className="group relative block size-7 rounded-full bg-zinc-200 ring-2 ring-[var(--page-bg)] transition-all duration-200 ease-out hover:z-10 hover:-translate-y-1 hover:scale-105 hover:shadow-[0_8px_18px_rgba(60,45,30,0.18)] focus-visible:z-10 focus-visible:-translate-y-1 motion-reduce:transform-none motion-reduce:transition-none dark:bg-zinc-800 dark:ring-[var(--page-bg)]"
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
                    className="pointer-events-none absolute bottom-full left-1/2 h-2 w-px -translate-x-1/2 bg-gradient-to-t from-[#b98d5f]/80 to-transparent opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 dark:from-[#d6bea0]/80"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-md border border-black/[0.06] bg-zinc-900 px-2 py-1 font-mono text-[11px] text-white opacity-0 shadow-lg transition-all duration-150 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 dark:border-white/[0.1] dark:bg-zinc-100 dark:text-zinc-900"
                  >
                    {friend.label}
                  </span>
                </a>
              ))}
            </div>
          </div>

          <nav aria-label="Footer links" className="flex flex-wrap items-center gap-2.5">
            <Link href="/about" className={HOVER_LINK}>About</Link>
            <Link href="/projects" className={HOVER_LINK}>Projects</Link>
            <Link href="/experience" className={HOVER_LINK}>Experience</Link>
            <Link href="/blogs" className={HOVER_LINK}>Writing</Link>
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
          aria-label="Command bar"
          className="fixed bottom-6 left-1/2 z-[70] w-[min(92vw,480px)] -translate-x-1/2 overflow-hidden rounded-2xl border border-black/10 bg-[var(--surface-bg)]/95 shadow-[0_18px_60px_rgba(30,22,14,0.22)] backdrop-blur-md dark:border-white/10 dark:bg-[#171717]/95"
        >
          <div className="flex items-center gap-2 border-b border-black/[0.07] px-3 py-2.5 dark:border-white/[0.08]">
            <span className="font-mono text-[12px] text-zinc-400">/</span>
            <input
              ref={inputRef}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActiveIndex(0);
              }}
              onKeyDown={onSearchKeyDown}
              placeholder="Search commands..."
              aria-label="Search commands"
              role="combobox"
              aria-expanded="true"
              aria-controls="footer-command-list"
              aria-activedescendant={
                filteredCommands[activeIndex]
                  ? `footer-command-${filteredCommands[activeIndex].id}`
                  : undefined
              }
              className="w-full bg-transparent text-[13px] text-zinc-800 outline-none placeholder:text-zinc-400 dark:text-zinc-100"
            />
            <button
              type="button"
              onClick={closeDock}
              aria-label="Close command bar"
              className="grid size-7 place-items-center rounded-lg text-zinc-500 transition-colors hover:bg-black/[0.05] hover:text-zinc-900 dark:hover:bg-white/[0.06] dark:hover:text-zinc-100"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          </div>

          <div
            id="footer-command-list"
            role="listbox"
            aria-label="Commands"
            className="max-h-72 overflow-y-auto p-1.5"
          >
            {filteredCommands.length === 0 ? (
              <p className="px-3 py-6 text-center text-[12px] text-zinc-400">
                No matching commands
              </p>
            ) : (
              filteredCommands.map((command, index) => (
                <button
                  key={command.id}
                  id={`footer-command-${command.id}`}
                  ref={(element) => {
                    commandRefs.current[index] = element;
                  }}
                  type="button"
                  role="option"
                  aria-selected={index === activeIndex}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => void runCommand(command)}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-[12px] transition-colors ${
                    index === activeIndex
                      ? "bg-zinc-100 text-zinc-900 dark:bg-white/[0.08] dark:text-zinc-100"
                      : "text-zinc-600 hover:bg-zinc-50 dark:text-zinc-400 dark:hover:bg-white/[0.04]"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className="font-mono text-[10px] opacity-50">
                      {command.href ? "↗" : command.action === "copy-email" ? "@" : "•"}
                    </span>
                    {command.label}
                  </span>
                  <span className="flex items-center gap-2 font-mono text-[10px] opacity-45">
                    {command.hint ? <span>{command.hint}</span> : null}
                    {index === activeIndex ? <span>↵</span> : null}
                  </span>
                </button>
              ))
            )}
          </div>

          <div className="flex items-center justify-between border-t border-black/[0.07] px-3 py-2 font-mono text-[10px] text-zinc-400 dark:border-white/[0.08]">
            <span>↑↓ navigate · ↵ run · esc close</span>
            <span>{filteredCommands.length} commands</span>
          </div>
        </div>
      ) : null}
    </>
  );
}
