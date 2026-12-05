import type { ContributionStatus } from "@/lib/contributions";

export interface ContributionDiff {
  additions: number;
  deletions: number;
}

const numberFormat = new Intl.NumberFormat("en-US");

/**
 * The only stats the open-source rows show: how many PRs were merged and the
 * total line diff across that organization's pull requests. Open and closed
 * counts stay out of the compact rows on purpose.
 */
export function MergedStats({
  counts,
  diff,
  className = "",
}: Readonly<{
  counts: Record<ContributionStatus, number>;
  diff: ContributionDiff;
  className?: string;
}>) {
  const hasDiff = diff.additions > 0 || diff.deletions > 0;

  return (
    <span className={`inline-flex flex-wrap items-center gap-x-3 gap-y-1 ${className}`}>
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-purple-500" />
        <span className="font-semibold tabular-nums text-zinc-700 dark:text-zinc-300">
          {numberFormat.format(counts.merged)}
        </span>
        <span>merged</span>
      </span>

      {hasDiff ? (
        <span
          className="inline-flex items-center gap-2 whitespace-nowrap font-mono text-[11px] tabular-nums"
          aria-label={`${numberFormat.format(diff.additions)} lines added, ${numberFormat.format(diff.deletions)} lines deleted`}
        >
          <span className="text-emerald-600 dark:text-emerald-400">
            +{numberFormat.format(diff.additions)}
          </span>
          <span className="text-rose-600 dark:text-rose-400">
            −{numberFormat.format(diff.deletions)}
          </span>
        </span>
      ) : null}
    </span>
  );
}
