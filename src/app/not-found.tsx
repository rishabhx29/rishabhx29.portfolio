import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Page not found",
  description: "The page you are looking for does not exist or has moved.",
  robots: {
    index: false,
    follow: true,
  },
};

const LINKS = [
  { href: "/projects", label: "Projects" },
  { href: "/playground", label: "Playground" },
  { href: "/blogs", label: "Writing" },
  { href: "/contact", label: "Contact" },
] as const;

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="page-column flex min-h-[70vh] flex-col items-start justify-center px-4 py-20"
    >
      <p className="font-mono text-[11px] tracking-[0.14em] text-[#8f4426] dark:text-[#d08962]">
        404
      </p>
      <h1 className="mt-2 font-serif text-[38px] font-normal leading-tight tracking-[-0.02em] text-zinc-900 dark:text-zinc-100 sm:text-[46px]">
        Page not found.
      </h1>
      <p className="mt-3 max-w-[46ch] text-[14px] leading-relaxed text-zinc-600 dark:text-zinc-400">
        That link doesn&apos;t point anywhere anymore. Head back home or jump straight to one of
        the main sections below.
      </p>
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#1f1d1a] bg-[#1f1d1a] px-4 py-2 text-[12.5px] font-medium text-[#faf8f3] transition-colors hover:bg-[#322e29] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 dark:border-[#f4f1ea] dark:bg-[#f4f1ea] dark:text-[#141414] dark:hover:bg-[#e6e1d7]"
        >
          <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
          Back home
        </Link>
        {LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="inline-flex items-center gap-1 rounded-full border border-black/[0.1] bg-[var(--surface-bg)] px-3.5 py-2 text-[12.5px] font-medium text-zinc-700 transition-colors hover:border-black/[0.2] hover:bg-[#ece7dd] hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:border-white/[0.1] dark:bg-[#161618] dark:text-zinc-300 dark:hover:border-white/[0.2] dark:hover:bg-[#1f1f22] dark:hover:text-zinc-100"
          >
            {link.label}
            <ArrowUpRight aria-hidden="true" className="h-3 w-3 opacity-60" />
          </Link>
        ))}
      </div>
    </main>
  );
}
