/**
 * Aggregation for the Open Source section: the site shows one organization row
 * per GitHub owner instead of a flat pull request list.
 *
 * Only merged PRs count. Open and unmerged PRs are fetched by the data layer
 * but are deliberately ignored here, so the merged count, line diff, and the
 * PRs listed inside an organization always describe the same set of work.
 */

import type { PRFilterType, PullRequest } from "./github";

export type ContributionStatus = PRFilterType;

export interface OrganizedPullRequest extends PullRequest {
  status: ContributionStatus;
}

export interface OrganizationContribution {
  name: string;
  counts: Record<ContributionStatus, number>;
  total: number;
  /** Line diff across the organization's merged pull requests only. */
  diff: { additions: number; deletions: number };
  /** Stars on the organization's most-starred contributed repository. */
  stars: number;
  pullRequests: OrganizedPullRequest[];
}

/** Work in the profile owner's own repositories is not a contributed organization. */
const PROFILE_OWNER = "rishabhx29";

/** Only organizations with a notable repository show up; small ones are noise. */
const MIN_ORGANIZATION_STARS = 100;

function activity(pr: PullRequest): number {
  return new Date(pr.mergedAt || pr.closedAt || pr.createdAt).getTime();
}

export function groupContributions(
  byType: Partial<Record<PRFilterType, PullRequest[]>>,
): OrganizationContribution[] {
  const groups = new Map<string, OrganizationContribution>();
  const seen = new Set<number>();

  for (const pr of byType.merged ?? []) {
    if (seen.has(pr.id)) continue;
    seen.add(pr.id);

    const owner = pr.repository.nameWithOwner.split("/")[0];
    if (!owner || owner.toLowerCase() === PROFILE_OWNER) continue;

    const key = owner.toLowerCase();
    let org = groups.get(key);
    if (!org) {
      org = {
        name: owner,
        counts: { merged: 0, open: 0, closed: 0 },
        total: 0,
        diff: { additions: 0, deletions: 0 },
        stars: 0,
        pullRequests: [],
      };
      groups.set(key, org);
    }

    org.counts.merged += 1;
    org.total += 1;
    org.diff.additions += pr.additions ?? 0;
    org.diff.deletions += pr.deletions ?? 0;
    org.stars = Math.max(org.stars, pr.repository.stargazerCount);
    org.pullRequests.push({ ...pr, status: "merged" });
  }

  return [...groups.values()]
    .filter((org) => org.stars >= MIN_ORGANIZATION_STARS && org.counts.merged > 0)
    .map((org) => ({
      ...org,
      pullRequests: [...org.pullRequests].sort((a, b) => activity(b) - activity(a)),
    }))
    .sort(
      (a, b) =>
        b.counts.merged - a.counts.merged ||
        a.name.localeCompare(b.name),
    );
}

/** `.../pull/7321` -> `"7321"`; null when the URL is not a pull request. */
export function pullRequestNumber(url: string): string | null {
  return /\/pull\/(\d+)/.exec(url)?.[1] ?? null;
}
