"use client";

import Link from "next/link";

import { groupContributions } from "@/lib/contributions";
import { OrganizationMark } from "./OrganizationMark";
import { MergedStats } from "./MergedStats";
import { usePullRequests } from "./use-pull-requests";

const VISIBLE_ORGS = 5;

/**
 * Homepage open-source section. One row per organization instead of a flat
 * pull request list; a row opens the detail page with that org expanded.
 */
export function OpenSourceOrgs() {
  const { prsByType, isLoaded } = usePullRequests();
  const orgs = groupContributions(prsByType);
  const visibleOrgs = orgs.slice(0, VISIBLE_ORGS);

  return (
    <div className="w-full flex flex-col">
      <div className="flex items-baseline gap-2.5 py-2">
        <span className="font-mono text-[10px] tracking-[0.1em] text-[#8f4426]/80 dark:text-[#d08962]/80">
          03
        </span>
        <h2 className="font-serif text-[21px] font-normal leading-tight tracking-[-0.015em] text-zinc-900 dark:text-zinc-100 sm:text-[23px]">
          Open source
        </h2>
      </div>

      <div className="relative pt-1 pb-2">
        {!isLoaded && orgs.length === 0 ? (
          <div aria-busy="true" className="border-y border-black/[0.08] dark:border-white/[0.08]">
            <span className="sr-only">Loading contributions</span>
            <div aria-hidden="true" className="flex flex-col divide-y divide-black/[0.08] dark:divide-white/[0.07]">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div key={idx} className="flex items-center gap-3 py-3.5 px-2">
                  <div className="h-8 w-8 shrink-0 animate-pulse rounded-full bg-[#e8e2d7] dark:bg-zinc-800/60" />
                  <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <div className="h-3.5 w-1/3 animate-pulse rounded-md bg-[#e8e2d7] dark:bg-zinc-800/60" />
                    <div className="h-3 w-1/2 animate-pulse rounded-md bg-[#e8e2d7] dark:bg-zinc-800/40" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : orgs.length > 0 ? (
          <>
            <div className="flex flex-col border-y border-black/[0.08] divide-y divide-black/[0.08] dark:border-white/[0.08] dark:divide-white/[0.07]">
              {visibleOrgs.map((org) => (
                <Link
                  key={org.name}
                  href={`/pull-requests?org=${encodeURIComponent(org.name)}`}
                  prefetch={false}
                  aria-label={`View pull requests for ${org.name}`}
                  className="group relative flex items-center gap-3.5 px-3 -mx-3 py-3.5 rounded-xl transition-colors hover:bg-[var(--surface-bg)]/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:hover:bg-white/[0.03] dark:focus-visible:ring-zinc-600"
                >
                  <OrganizationMark name={org.name} />
                  <span className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="truncate text-[14px] font-medium text-zinc-900 dark:text-zinc-100">
                      {org.name}
                    </span>
                    <MergedStats
                      counts={org.counts}
                      diff={org.diff}
                      className="text-[12px] text-zinc-500 dark:text-zinc-400"
                    />
                  </span>
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    className="h-3.5 w-3.5 shrink-0 text-zinc-400 transition-transform duration-300 ease-out group-hover:translate-x-0.5 motion-reduce:transition-none dark:text-zinc-500"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  >
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                  </svg>
                </Link>
              ))}
            </div>

            <div className="mt-5 flex justify-center relative z-20">
              <Link
                href="/pull-requests"
                prefetch={false}
                aria-label="View every organization and pull request"
                className="group inline-flex items-center gap-1.5 rounded-full border border-black/[0.1] bg-[var(--surface-bg)]/90 px-4 py-2 text-[12.5px] font-medium text-zinc-700 transition-all duration-200 hover:border-black/[0.2] hover:bg-[#ece7dd] hover:text-zinc-900 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:border-white/[0.1] dark:bg-[#161618] dark:text-zinc-300 dark:hover:border-white/[0.2] dark:hover:bg-[#1f1f22] dark:hover:text-zinc-100"
              >
                All {orgs.length} organizations
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  className="w-3.5 h-3.5 text-zinc-400 transition-transform duration-200 motion-reduce:transition-none group-hover:translate-x-0.5 group-hover:text-zinc-900 dark:text-zinc-500 dark:group-hover:text-zinc-200"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </Link>
            </div>
          </>
        ) : (
          <p className="py-4 text-[13px] text-zinc-500 dark:text-zinc-400">
            No contributions to show right now.{" "}
            <a
              href="https://github.com/rishabhx29"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-zinc-700 underline underline-offset-4 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-100"
            >
              View the profile on GitHub
            </a>
            .
          </p>
        )}
      </div>
    </div>
  );
}
