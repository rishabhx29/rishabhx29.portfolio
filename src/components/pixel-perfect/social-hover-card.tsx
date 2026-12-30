"use client";

import React, { useCallback, useRef, useState } from "react";
import * as HoverCard from "@radix-ui/react-hover-card";
import Image from "next/image";
import { ArrowUpRight, Check, Copy, MapPin, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { fetchGithubProfile, type GithubProfile } from "@/lib/github";
import { experiences } from "@/data/experienceData";
import { projectsData } from "@/data/projectsData";
import { siteEducation, siteLocation, siteName, siteSocials } from "@/lib/site";

const PROFILE_CACHE_KEY = "github_profile_v2";
const PROFILE_CACHE_TTL_MS = 10 * 60 * 1000;

interface CachedProfile {
  fetchedAt: number;
  profile: GithubProfile;
}

const FALLBACK_GITHUB_REPOS = projectsData.slice(0, 2).map((project) => ({
  name: project.slug,
  url: project.github,
  stargazerCount: 0,
  primaryLanguage: null,
}));

function readCachedGithubProfile(): GithubProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PROFILE_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedProfile>;
    if (
      !parsed?.profile ||
      typeof parsed.fetchedAt !== "number" ||
      Date.now() - parsed.fetchedAt > PROFILE_CACHE_TTL_MS
    ) {
      return null;
    }
    return parsed.profile;
  } catch {
    return null;
  }
}

function readCachedTotalContributions(): number | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem("github_contributions");
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { totalContributions?: unknown };
    return typeof parsed.totalContributions === "number" ? parsed.totalContributions : null;
  } catch {
    return null;
  }
}

function writeCachedGithubProfile(profile: GithubProfile) {
  if (typeof window === "undefined") return;
  try {
    const payload: CachedProfile = { fetchedAt: Date.now(), profile };
    window.localStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore quota/storage errors; live state still renders.
  }
}

function useLiveGithubProfile(enabled: boolean) {
  const [profile, setProfile] = useState<GithubProfile | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "live" | "offline">("idle");
  const inFlightRef = useRef(false);

  const load = useCallback(() => {
    if (!enabled) return;

    const cached = readCachedGithubProfile();
    if (cached) {
      setProfile((prev) =>
        prev ?? {
          ...cached,
          totalContributions: cached.totalContributions ?? readCachedTotalContributions(),
        },
      );
      setStatus("live");
      return;
    }

    if (inFlightRef.current || status === "live") return;

    inFlightRef.current = true;
    setStatus("loading");
    void fetchGithubProfile()
      .then((fresh) => {
        if (fresh) {
          const enriched: GithubProfile = {
            ...fresh,
            totalContributions: fresh.totalContributions ?? readCachedTotalContributions(),
          };
          setProfile(enriched);
          writeCachedGithubProfile(enriched);
          setStatus("live");
        } else {
          setStatus("offline");
        }
      })
      .finally(() => {
        inFlightRef.current = false;
      });
  }, [enabled, status]);

  return { profile, status, load };
}

function CardFooterLink({ href, label }: Readonly<{ href: string; label: string }>) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group/link mt-3 flex items-center justify-between border-t border-black/[0.07] pt-2.5 font-mono text-[10.5px] text-zinc-500 transition-colors hover:text-[#8f4426] dark:border-white/[0.08] dark:text-zinc-400 dark:hover:text-[#d08962]"
    >
      <span className="truncate">{label}</span>
      <ArrowUpRight className="h-3 w-3 shrink-0 transition-transform duration-150 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
    </a>
  );
}

function GithubCardContent({
  profile,
  status,
}: Readonly<{
  profile: GithubProfile | null;
  status: "idle" | "loading" | "live" | "offline";
}>) {
  const isLive = status === "live" && profile !== null;
  const isLoading = status === "loading" && profile === null;
  const repos = isLive && profile.pinnedRepos.length > 0 ? profile.pinnedRepos : FALLBACK_GITHUB_REPOS;
  const displayBio =
    profile?.bio?.trim() ||
    "Full-stack & local-first tools — building SerumUI, Todoke, Tessera & Traceon.";
  const displayLocation = profile?.location?.trim() || siteLocation;

  return (
    <div className="p-3.5">
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full border border-black/[0.08] bg-[var(--page-bg)] dark:border-white/[0.12]">
            <Image
              src={profile?.avatarUrl || "https://github.com/rishabhx29.png"}
              alt={profile?.name || siteName}
              width={44}
              height={44}
              unoptimized
              sizes="44px"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <h3 className="truncate text-[13.5px] font-semibold tracking-[-0.01em] text-zinc-900 dark:text-zinc-50">
              {profile?.name || siteName}
            </h3>
            <p className="mt-0.5 truncate font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
              @{profile?.login || "rishabhx29"}
            </p>
          </div>
        </div>

        {isLive && (
          <span
            title="Live data from GitHub"
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-600/20 bg-emerald-500/10 px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.06em] text-emerald-700 dark:border-emerald-400/20 dark:text-emerald-300"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            live
          </span>
        )}
      </div>

      <p className="mt-2.5 text-[12px] leading-[1.55] text-zinc-700 dark:text-zinc-300">
        {displayBio}
      </p>

      <div className="mt-2 flex items-center gap-1 text-[11px] text-zinc-500 dark:text-zinc-400">
        <MapPin aria-hidden="true" className="h-3 w-3 shrink-0 opacity-75" />
        <span className="truncate">{displayLocation}</span>
      </div>

      <div className="mt-2.5 flex flex-col gap-1">
        {repos.map((repo) => (
          <a
            key={repo.name}
            href={repo.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group/repo flex items-center justify-between gap-2 rounded-lg border border-black/[0.06] bg-black/[0.02] px-2.5 py-1.5 text-[11.5px] transition-colors hover:border-black/[0.14] hover:bg-black/[0.04] dark:border-white/[0.07] dark:bg-white/[0.03] dark:hover:border-white/[0.15] dark:hover:bg-white/[0.06]"
          >
            <span className="truncate font-mono font-medium text-zinc-800 group-hover/repo:text-[#8f4426] dark:text-zinc-200 dark:group-hover/repo:text-[#d08962]">
              {repo.name}
            </span>
            <span className="flex shrink-0 items-center gap-2 font-mono text-[10.5px] text-zinc-500 dark:text-zinc-400">
              {repo.primaryLanguage && (
                <span className="flex items-center gap-1">
                  {repo.primaryLanguage.color && (
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: repo.primaryLanguage.color }}
                    />
                  )}
                  {repo.primaryLanguage.name}
                </span>
              )}
              {repo.stargazerCount > 0 && (
                <span className="inline-flex items-center gap-0.5 tabular-nums">
                  <Star aria-hidden="true" className="h-2.5 w-2.5" />
                  {repo.stargazerCount}
                </span>
              )}
            </span>
          </a>
        ))}
      </div>

      {isLoading ? (
        <div className="mt-3 flex items-center gap-3 border-t border-black/[0.07] pt-2.5 dark:border-white/[0.08]">
          <div className="h-3 w-16 animate-pulse rounded bg-black/[0.08] dark:bg-white/[0.08]" />
          <div className="h-3 w-20 animate-pulse rounded bg-black/[0.08] dark:bg-white/[0.08]" />
        </div>
      ) : isLive ? (
        <div className="mt-3 flex flex-wrap items-center gap-x-3.5 gap-y-1 border-t border-black/[0.07] pt-2.5 text-[11.5px] tabular-nums text-zinc-500 dark:border-white/[0.08] dark:text-zinc-400">
          <span>
            <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
              {profile.publicRepos}
            </strong>{" "}
            repos
          </span>
          <span>
            <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
              {profile.followers}
            </strong>{" "}
            followers
          </span>
          {profile.totalContributions !== null && (
            <span>
              <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
                {profile.totalContributions}
              </strong>{" "}
              contribs
            </span>
          )}
        </div>
      ) : (
        <CardFooterLink href={siteSocials.github} label="github.com/rishabhx29" />
      )}
    </div>
  );
}

function XCardContent() {
  return (
    <div>
      <div className="relative h-12 w-full overflow-hidden border-b border-black/[0.06] bg-[var(--page-bg)] dark:border-white/[0.08]">
        <Image
          src="/banner-living/sky-dusk.webp"
          alt=""
          aria-hidden="true"
          fill
          unoptimized
          sizes="292px"
          className="object-cover object-[50%_62%] dark:hidden"
        />
        <Image
          src="/banner-living/skyline-dusk.webp"
          alt=""
          aria-hidden="true"
          fill
          unoptimized
          sizes="292px"
          className="object-cover object-bottom dark:hidden"
        />
        <Image
          src="/banner-living/sky-night.webp"
          alt=""
          aria-hidden="true"
          fill
          unoptimized
          sizes="292px"
          className="hidden object-cover object-[50%_60%] dark:block"
        />
        <Image
          src="/banner-living/skyline-night.webp"
          alt=""
          aria-hidden="true"
          fill
          unoptimized
          sizes="292px"
          className="hidden object-cover object-bottom dark:block"
        />
      </div>

      <div className="p-3.5 pt-0">
        <div className="relative mb-1.5 h-7">
          <div className="absolute -top-6 left-0 h-12 w-12 overflow-hidden rounded-full border-2 border-[var(--surface-bg)] bg-[var(--page-bg)] shadow-sm dark:border-[#161618]">
            <Image
              src="/Rishabh-photo.jpg"
              alt={siteName}
              width={48}
              height={48}
              quality={80}
              sizes="48px"
              className="h-full w-full object-cover"
            />
          </div>
          <span className="absolute right-0 top-1.5 font-mono text-[10px] tracking-[0.06em] text-[#8f4426] dark:text-[#d08962]">
            build in public
          </span>
        </div>

        <h3 className="text-[13.5px] font-semibold tracking-[-0.01em] text-zinc-900 dark:text-zinc-50">
          {siteName}
        </h3>
        <p className="mt-0.5 font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
          @rishabhx29
        </p>

        <p className="mt-2 text-[12px] leading-[1.55] text-zinc-700 dark:text-zinc-300">
          Shipping notes, UI craft, and engineering updates while building SerumUI, Todoke &amp; Tessera.
        </p>

        <div className="mt-2.5 flex flex-wrap gap-1">
          {["SerumUI", "TypeScript", "Rust", "Open Source"].map((topic) => (
            <span
              key={topic}
              className="rounded-full border border-black/[0.07] bg-black/[0.025] px-2 py-0.5 font-mono text-[10px] text-zinc-600 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-zinc-300"
            >
              {topic}
            </span>
          ))}
        </div>

        <CardFooterLink href={siteSocials.x} label="x.com/rishabhx29" />
      </div>
    </div>
  );
}

function LinkedInCardContent() {
  const internship = experiences[0];
  const ossRole = experiences[1];

  return (
    <div className="p-3.5">
      <div className="flex items-center gap-2.5">
        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full border border-black/[0.08] bg-[var(--page-bg)] dark:border-white/[0.12]">
          <Image
            src="/Rishabh-photo.jpg"
            alt={siteName}
            width={44}
            height={44}
            quality={80}
            sizes="44px"
            className="h-full w-full object-cover"
          />
        </div>
        <div className="min-w-0">
          <h3 className="truncate text-[13.5px] font-semibold tracking-[-0.01em] text-zinc-900 dark:text-zinc-50">
            {siteName}
          </h3>
          <p className="mt-0.5 truncate text-[11px] text-zinc-500 dark:text-zinc-400">
            Full-Stack Engineer · {siteLocation}
          </p>
        </div>
      </div>

      <div className="mt-3 space-y-1.5 border-t border-black/[0.07] pt-2.5 dark:border-white/[0.08]">
        {internship && (
          <div className="flex items-baseline justify-between gap-2 text-[11.5px]">
            <span className="truncate font-medium text-zinc-800 dark:text-zinc-200">
              {internship.role}
            </span>
            <span className="shrink-0 font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
              Ecera System
            </span>
          </div>
        )}
        {ossRole && (
          <div className="flex items-baseline justify-between gap-2 text-[11.5px]">
            <span className="truncate font-medium text-zinc-800 dark:text-zinc-200">
              {ossRole.role} ({ossRole.title})
            </span>
            <span className="shrink-0 font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
              &amp; GSSoC
            </span>
          </div>
        )}
        <div className="flex items-baseline justify-between gap-2 text-[11.5px]">
          <span className="truncate text-zinc-600 dark:text-zinc-300">
            {siteEducation.shortName} · CSE (AI &amp; Robotics)
          </span>
          <span className="shrink-0 font-mono text-[10px] tabular-nums text-[#8f4426] dark:text-[#d08962]">
            {siteEducation.cgpa}
          </span>
        </div>
      </div>

      <CardFooterLink href={siteSocials.linkedin} label="linkedin.com/in/rishabh-tripathi" />
    </div>
  );
}

function DiscordCardContent() {
  const [copied, setCopied] = useState(false);
  const handle = "rishabhx29";

  const handleCopy = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    try {
      await navigator.clipboard.writeText(handle);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable; ignore gracefully.
    }
  };

  return (
    <div className="p-3.5">
      <div className="flex items-center gap-2.5">
        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full border border-black/[0.08] bg-[var(--page-bg)] dark:border-white/[0.12]">
          <Image
            src="/Rishabh-Avatar.jpg"
            alt={siteName}
            width={44}
            height={44}
            quality={80}
            sizes="44px"
            className="h-full w-full object-cover"
          />
        </div>
        <div className="min-w-0">
          <h3 className="truncate text-[13.5px] font-semibold tracking-[-0.01em] text-zinc-900 dark:text-zinc-50">
            Rishabh
          </h3>
          <p className="mt-0.5 truncate font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
            @{handle}
          </p>
        </div>
      </div>

      <p className="mt-2.5 text-[12px] leading-[1.55] text-zinc-700 dark:text-zinc-300">
        Best place for quick dev chats, open-source collabs, or pair debugging.
      </p>

      <button
        type="button"
        onClick={handleCopy}
        className="mt-3 flex w-full cursor-pointer items-center justify-between rounded-lg border border-black/[0.09] bg-black/[0.03] px-2.5 py-1.5 font-mono text-[11px] text-zinc-700 transition-colors hover:border-black/[0.18] hover:bg-black/[0.06] active:scale-[0.98] dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-zinc-200 dark:hover:border-white/[0.18] dark:hover:bg-white/[0.08]"
      >
        <span>{copied ? "Copied username" : `Copy @${handle}`}</span>
        {copied ? (
          <Check aria-hidden="true" className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
        ) : (
          <Copy aria-hidden="true" className="h-3.5 w-3.5 opacity-70" />
        )}
      </button>
    </div>
  );
}

const SUPPORTED_SOCIALS = new Set(["GitHub", "X", "LinkedIn", "Discord"]);

type SocialHoverCardProps = Readonly<{
  socialName: string;
  children: React.ReactNode;
}>;

export default function SocialHoverCard({ socialName, children }: SocialHoverCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const isGithub = socialName === "GitHub";
  const { profile, status, load } = useLiveGithubProfile(isGithub);

  if (!SUPPORTED_SOCIALS.has(socialName)) {
    return <>{children}</>;
  }

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (open && isGithub) {
      load();
    }
  };

  return (
    <HoverCard.Root
      open={isOpen}
      onOpenChange={handleOpenChange}
      openDelay={90}
      closeDelay={140}
    >
      <HoverCard.Trigger asChild onPointerEnter={isGithub ? load : undefined} onFocus={isGithub ? load : undefined}>
        <span className="inline-block">{children}</span>
      </HoverCard.Trigger>
      {isOpen ? (
        <HoverCard.Portal>
          <HoverCard.Content
            side="bottom"
            align="center"
            sideOffset={8}
            collisionPadding={12}
            className={cn(
              "z-50 w-[272px] overflow-hidden rounded-xl border border-black/[0.09] bg-[var(--surface-bg)]/95 text-zinc-900 shadow-[0_14px_38px_rgba(31,29,26,0.12)] backdrop-blur-md outline-none sm:w-[292px]",
              "origin-[var(--radix-hover-card-content-transform-origin)] animate-in fade-in-0 zoom-in-[0.97] slide-in-from-top-1 duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:animate-none",
              "dark:border-white/[0.09] dark:bg-[#161618]/95 dark:text-zinc-100 dark:shadow-[0_18px_44px_rgba(0,0,0,0.55)]",
            )}
          >
            {socialName === "GitHub" && <GithubCardContent profile={profile} status={status} />}
            {socialName === "X" && <XCardContent />}
            {socialName === "LinkedIn" && <LinkedInCardContent />}
            {socialName === "Discord" && <DiscordCardContent />}
          </HoverCard.Content>
        </HoverCard.Portal>
      ) : null}
    </HoverCard.Root>
  );
}
