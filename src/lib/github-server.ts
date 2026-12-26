import { unstable_cache } from "next/cache";
import { VERIFIED_MERGED_PRS } from "@/data/openSourceFallback";
import { isExcludedPullRequest, type PullRequest } from "@/lib/github";
import { PULL_REQUEST_SEARCH_QUERIES, type PRFilterType } from "@/lib/github-queries";

export type PullRequestsByType = Partial<Record<PRFilterType, PullRequest[]>>;

function recency(pr: PullRequest): number {
  return new Date(pr.mergedAt || pr.closedAt || pr.createdAt).getTime();
}

async function fetchMergedFromGithub(): Promise<PullRequest[]> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return VERIFIED_MERGED_PRS;

  try {
    const response = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ query: PULL_REQUEST_SEARCH_QUERIES.merged }),
      signal: AbortSignal.timeout(4_500),
      next: { revalidate: 3600 },
    });

    if (!response.ok || !response.headers.get("content-type")?.includes("application/json")) {
      return VERIFIED_MERGED_PRS;
    }

    const payload = (await response.json()) as {
      data?: {
        search?: {
          edges?: Array<{ node?: PullRequest | null } | null>;
        };
      };
    };

    const edges = payload.data?.search?.edges;
    if (!edges || edges.length === 0) return VERIFIED_MERGED_PRS;

    const live = edges
      .flatMap((edge) => (edge?.node ? [edge.node] : []))
      .filter((pr) => !isExcludedPullRequest(pr))
      .sort((a, b) => recency(b) - recency(a));

    return live.length > 0 ? live : VERIFIED_MERGED_PRS;
  } catch {
    return VERIFIED_MERGED_PRS;
  }
}

const getCachedMergedPrs = unstable_cache(
  fetchMergedFromGithub,
  ["github-merged-prs-v1"],
  { revalidate: 3600 },
);

/**
 * Server-side pull requests payload for SSR/ISR pages (`/` and `/pull-requests`).
 * Ensures search crawlers, AI answer engines, and first-paint browsers receive
 * complete organization and PR markup in the initial HTML without waiting for
 * client hydration.
 */
export async function fetchServerPullRequests(): Promise<PullRequestsByType> {
  const merged = await getCachedMergedPrs();
  return { merged };
}
