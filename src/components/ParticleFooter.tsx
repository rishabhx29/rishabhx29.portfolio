"use client";

import Link from "next/link";
import { ArrowUp, FolderOpen, Home, Mail, PenLine } from "lucide-react";
import { DeferredRishabhParticles } from "@/components/deferred-visuals";

const QUICK_LINKS = [
  { label: "Home", href: "/", icon: Home },
  { label: "Projects", href: "/projects", icon: FolderOpen },
  { label: "Writing", href: "/blogs", icon: PenLine },
  { label: "Contact", href: "/contact", icon: Mail },
] as const;

export function ParticleFooter() {
  return (
    <section
      aria-label="RISHABH particle wordmark"
      className="relative w-full overflow-hidden bg-[#08080a] dark:bg-black"
    >
      <p className="sr-only">RISHABH</p>

      <div className="mx-auto h-[280px] w-full max-w-[1100px] sm:h-[360px] md:h-[400px]">
        <DeferredRishabhParticles />
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-5 flex justify-center">
        <nav
          aria-label="Footer quick links"
          className="pointer-events-auto flex items-center gap-0.5 rounded-full border border-white/10 bg-white/[0.04] p-1.5 text-white/50 backdrop-blur-sm"
        >
          {QUICK_LINKS.map(({ label, href, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              aria-label={label}
              title={label}
              className="grid size-8 place-items-center rounded-full transition-colors duration-150 hover:bg-white/10 hover:text-white/90 focus-visible:bg-white/10 focus-visible:text-white/90"
            >
              <Icon className="size-3.5" aria-hidden="true" />
            </Link>
          ))}
        </nav>
      </div>

      <button
        type="button"
        aria-label="Back to top"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className="absolute bottom-5 right-5 grid size-9 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-white/50 backdrop-blur-sm transition-colors duration-150 hover:border-white/20 hover:bg-white/10 hover:text-white/90 focus-visible:border-white/20 focus-visible:text-white/90 motion-reduce:transition-none"
      >
        <ArrowUp className="size-4" aria-hidden="true" />
      </button>
    </section>
  );
}
