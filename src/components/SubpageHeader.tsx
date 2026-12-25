import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { TopControls } from "@/components/TopControls";
import { CurrentTime } from "@/components/CurrentTime";
import { FooterBackground } from "@/components/FooterBackground";

export interface SubpageHeaderProps {
  readonly title: string;
  readonly subtitle?: string;
  readonly kicker?: string;
  readonly backHref?: string;
  readonly backLabel?: string;
  readonly titleAs?: "h1" | "p";
  readonly headerAs?: "header" | "div";
}

/**
 * Shared warm-paper editorial header band used by subpages.
 * Matches the homepage's serif heading, mono kickers, and surface tokens.
 */
export function SubpageHeader({
  title,
  subtitle,
  kicker,
  backHref = "/",
  backLabel = "Back to home",
  titleAs = "h1",
  headerAs = "div",
}: SubpageHeaderProps) {
  const TitleTag = titleAs;
  const HeaderTag = headerAs;

  return (
    <>
      <div className="pointer-events-auto absolute left-0 right-0 top-0 -z-0 h-[var(--banner-h)] page-band">
        <FooterBackground />
        <div className="pointer-events-auto absolute bottom-3 right-2 z-10">
          <CurrentTime />
        </div>
      </div>

      <HeaderTag className="absolute left-0 right-0 top-[var(--banner-h)] z-40 flex h-[var(--profile-h)] items-center px-4 page-band">
        <div className="flex w-full items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
            <Link
              href={backHref}
              aria-label={backLabel}
              className="group flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-black/[0.09] bg-[var(--surface-bg)]/90 text-zinc-500 transition-colors hover:border-black/[0.2] hover:bg-[#ece7dd] hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:border-white/[0.1] dark:bg-[#161618] dark:text-zinc-400 dark:hover:border-white/[0.2] dark:hover:bg-[#1f1f22] dark:hover:text-zinc-100"
            >
              <ArrowLeft className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5" />
            </Link>
            <div className="flex min-w-0 flex-col justify-center">
              {kicker && (
                <span className="mb-1 font-mono text-[10px] tracking-[0.1em] text-[#8f4426]/85 dark:text-[#d08962]/85">
                  {kicker}
                </span>
              )}
              <TitleTag className="truncate font-serif text-[23px] font-normal leading-none tracking-[-0.02em] text-zinc-900 dark:text-zinc-100 sm:text-[27px]">
                {title}
              </TitleTag>
              {subtitle && (
                <p className="mt-1 truncate font-mono text-[11px] tracking-[0.01em] text-zinc-500 dark:text-zinc-400">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex h-20 shrink-0 items-start justify-end gap-2 py-1 sm:h-24 sm:gap-3 max-md:hidden">
            <TopControls />
          </div>
        </div>
      </HeaderTag>
    </>
  );
}
