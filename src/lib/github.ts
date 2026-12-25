/**
 * GitHub data module — the seam between the site and GitHub.
 *
 * Owns: query text, transport, response guarding, and the fallback contract.
 * The contract: every function resolves with typed data, or `null` when GitHub
 * is unreachable/unconfigured/misshapen. `null` means "render your cached or
 * offline state"; callers never inspect HTTP details.
 *
 * The `/api/github` route stays a thin token adapter: it injects the server-side
 * GITHUB_TOKEN, executes only the queries allowlisted in `./github-queries`, and
 * folds its own failures into `{ data: null, fallback: true }`.
 */

import {
  CONTRIBUTION_CALENDAR_QUERY,
  LATEST_PUSH_QUERY,
  PULL_REQUEST_SEARCH_QUERIES,
  USER_PROFILE_QUERY,
  type PRFilterType,
} from "./github-queries";

export type { PRFilterType };

export interface GithubPinnedRepo {
  name: string;
  url: string;
  stargazerCount: number;
  primaryLanguage: {
    name: string;
    color: string | null;
  } | null;
}

export interface GithubProfile {
  name: string;
  login: string;
  avatarUrl: string;
  bio: string | null;
  location: string | null;
  followers: number;
  following: number;
  publicRepos: number;
  totalContributions: number | null;
  pinnedRepos: GithubPinnedRepo[];
}

export interface GithubLatestPush {
  repo: string;
  url: string;
  pushedAt: string;
}

export interface ContributionCalendar {
  totalContributions: number;
  months: Array<{ name: string }>;
  weeks: Array<{
    contributionDays: Array<{
      contributionCount: number;
      date: string;
    }>;
  }>;
}

export interface ContributionStats {
  currentStreak: number;
  longestStreak: number;
  busiestDay: {
    count: number;
    date: string;
  } | null;
}

/**
 * Derive current streak, longest streak, and busiest day directly from calendar
 * weeks. If today (the final entry) has 0 contributions yet, an ongoing streak
 * ending yesterday still counts as the current streak.
 */
export function computeContributionStats(
  weeks: ContributionCalendar["weeks"],
): ContributionStats {
  const days = weeks
    .flatMap((week) => week.contributionDays)
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date));

  if (days.length === 0) {
    return { currentStreak: 0, longestStreak: 0, busiestDay: null };
  }

  let longestStreak = 0;
  let running = 0;
  let busiestDay: ContributionStats["busiestDay"] = null;

  for (const day of days) {
    if (day.contributionCount > 0) {
      running += 1;
      if (running > longestStreak) longestStreak = running;
      if (!busiestDay || day.contributionCount >= busiestDay.count) {
        busiestDay = { count: day.contributionCount, date: day.date };
      }
    } else {
      running = 0;
    }
  }

  let endIndex = days.length - 1;
  if (days[endIndex].contributionCount === 0 && endIndex > 0) {
    endIndex -= 1;
  }

  let currentStreak = 0;
  for (let i = endIndex; i >= 0; i -= 1) {
    if (days[i].contributionCount > 0) {
      currentStreak += 1;
    } else {
      break;
    }
  }

  return { currentStreak, longestStreak, busiestDay };
}

export interface PullRequest {
  id: number;
  title: string;
  url: string;
  repository: {
    nameWithOwner: string;
    stargazerCount: number;
  };
  state: string;
  createdAt: string;
  mergedAt?: string;
  closedAt?: string;
  /** Line diff for the PR; absent only in stale localStorage payloads. */
  additions?: number;
  deletions?: number;
}

/** Run a GraphQL query through the thin adapter. Returns `data.data` or null. */
async function runQuery(query: string): Promise<Record<string, unknown> | null> {
  try {
    const response = await fetch("/api/github", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query }),
    });

    if (!response.ok || !response.headers.get("content-type")?.includes("application/json")) {
      return null;
    }

    const payload = (await response.json()) as {
      data?: Record<string, unknown> | null;
    };
    return payload.data ?? null;
  } catch {
    return null;
  }
}

/** Contribution calendar for the profile owner, or null when offline. */
export async function fetchContributionCalendar(): Promise<ContributionCalendar | null> {
  const data = await runQuery(CONTRIBUTION_CALENDAR_QUERY);

  const calendar = (
    data as {
      user?: {
        contributionsCollection?: { contributionCalendar?: ContributionCalendar };
      };
    } | null
  )?.user?.contributionsCollection?.contributionCalendar;

  return calendar ?? null;
}

type GraphQLUserProfile = {
  name?: string | null;
  login?: string;
  avatarUrl?: string;
  bio?: string | null;
  location?: string | null;
  followers?: { totalCount?: number };
  following?: { totalCount?: number };
  repositories?: { totalCount?: number };
  contributionsCollection?: {
    contributionCalendar?: { totalContributions?: number };
  };
  pinnedItems?: {
    nodes?: Array<{
      name?: string;
      url?: string;
      stargazerCount?: number;
      primaryLanguage?: { name?: string; color?: string | null } | null;
    } | null>;
  };
};

type RestUserProfile = {
  name?: string | null;
  login?: string;
  avatar_url?: string;
  bio?: string | null;
  location?: string | null;
  followers?: number;
  following?: number;
  public_repos?: number;
};

type RestRepo = {
  name?: string;
  html_url?: string;
  stargazers_count?: number;
  language?: string | null;
  fork?: boolean;
  pushed_at?: string;
};

const GITHUB_USERNAME = "rishabhx29";

async function fetchPublicRestProfile(): Promise<GithubProfile | null> {
  try {
    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${GITHUB_USERNAME}`, {
        headers: { Accept: "application/vnd.github+json" },
        signal: AbortSignal.timeout(6_000),
      }),
      fetch(
        `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=12&type=owner`,
        {
          headers: { Accept: "application/vnd.github+json" },
          signal: AbortSignal.timeout(6_000),
        },
      ),
    ]);

    if (!userRes.ok || !userRes.headers.get("content-type")?.includes("application/json")) {
      return null;
    }

    const user = (await userRes.json()) as RestUserProfile;
    if (!user?.login || typeof user.followers !== "number" || typeof user.public_repos !== "number") {
      return null;
    }

    let pinnedRepos: GithubPinnedRepo[] = [];
    if (reposRes.ok && reposRes.headers.get("content-type")?.includes("application/json")) {
      const repos = (await reposRes.json()) as RestRepo[];
      if (Array.isArray(repos)) {
        pinnedRepos = repos
          .filter((repo) => !repo.fork && repo.name && repo.html_url)
          .sort((a, b) => (b.stargazers_count ?? 0) - (a.stargazers_count ?? 0))
          .slice(0, 2)
          .map((repo) => ({
            name: repo.name!,
            url: repo.html_url!,
            stargazerCount: repo.stargazers_count ?? 0,
            primaryLanguage: repo.language ? { name: repo.language, color: null } : null,
          }));
      }
    }

    return {
      name: user.name?.trim() || user.login,
      login: user.login,
      avatarUrl: user.avatar_url || `https://github.com/${GITHUB_USERNAME}.png`,
      bio: user.bio ?? null,
      location: user.location ?? null,
      followers: user.followers,
      following: user.following ?? 0,
      publicRepos: user.public_repos,
      totalContributions: null,
      pinnedRepos,
    };
  } catch {
    return null;
  }
}

/**
 * Live GitHub profile summary for the hover card, or null when offline.
 * Uses `/api/github` first (server token + cache) and falls back to GitHub's
 * public REST endpoint when the server token is unconfigured.
 */
export async function fetchGithubProfile(): Promise<GithubProfile | null> {
  const data = await runQuery(USER_PROFILE_QUERY);
  const user = (data as { user?: GraphQLUserProfile | null } | null)?.user;

  if (user?.login && typeof user.followers?.totalCount === "number") {
    const pinnedRepos: GithubPinnedRepo[] = (user.pinnedItems?.nodes ?? []).flatMap((node) => {
      if (!node?.name || !node?.url) return [];
      return [
        {
          name: node.name,
          url: node.url,
          stargazerCount: node.stargazerCount ?? 0,
          primaryLanguage: node.primaryLanguage?.name
            ? { name: node.primaryLanguage.name, color: node.primaryLanguage.color ?? null }
            : null,
        },
      ];
    });

    return {
      name: user.name?.trim() || user.login,
      login: user.login,
      avatarUrl: user.avatarUrl || `https://github.com/${GITHUB_USERNAME}.png`,
      bio: user.bio ?? null,
      location: user.location ?? null,
      followers: user.followers.totalCount,
      following: user.following?.totalCount ?? 0,
      publicRepos: user.repositories?.totalCount ?? 0,
      totalContributions:
        user.contributionsCollection?.contributionCalendar?.totalContributions ?? null,
      pinnedRepos,
    };
  }

  return fetchPublicRestProfile();
}

/**
 * Most recently pushed public repository for the status bar, or null when offline.
 */
export async function fetchLatestPush(): Promise<GithubLatestPush | null> {
  const data = await runQuery(LATEST_PUSH_QUERY);
  const node = (
    data as {
      user?: {
        repositories?: {
          nodes?: Array<{ name?: string; url?: string; pushedAt?: string } | null>;
        };
      };
    } | null
  )?.user?.repositories?.nodes?.[0];

  if (node?.name && node?.url && node?.pushedAt) {
    return { repo: node.name, url: node.url, pushedAt: node.pushedAt };
  }

  try {
    const res = await fetch(
      `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=pushed&per_page=1&type=owner`,
      {
        headers: { Accept: "application/vnd.github+json" },
        signal: AbortSignal.timeout(6_000),
      },
    );
    if (!res.ok || !res.headers.get("content-type")?.includes("application/json")) {
      return null;
    }
    const repos = (await res.json()) as RestRepo[];
    const latest = Array.isArray(repos) ? repos[0] : undefined;
    if (latest?.name && latest?.html_url && latest?.pushed_at) {
      return { repo: latest.name, url: latest.html_url, pushedAt: latest.pushed_at };
    }
    return null;
  } catch {
    return null;
  }
}

/** PRs that shouldn't appear in the open-source timeline. */
export function isExcludedPullRequest(pr: PullRequest): boolean {
  const repo = pr.repository.nameWithOwner.toLowerCase();
  return (
    (pr.title === "Main" && repo === "rishabhx29/flexprice-storybook") ||
    repo.includes("codebuff")
  );
}

function recency(pr: PullRequest): number {
  return new Date(pr.mergedAt || pr.closedAt || pr.createdAt).getTime();
}

/** The profile owner's PRs for a filter type, newest first — or null when offline. */
export async function fetchPullRequests(type: PRFilterType): Promise<PullRequest[] | null> {
  const data = await runQuery(PULL_REQUEST_SEARCH_QUERIES[type]);

  const edges = (
    data as {
      search?: {
        edges?: Array<{ node?: PullRequest | null } | null>;
      };
    } | null
  )?.search?.edges;

  if (!edges) return null;

  return edges
    .flatMap((edge) => (edge?.node ? [edge.node] : []))
    .filter((pr) => !isExcludedPullRequest(pr))
    .sort((a, b) => recency(b) - recency(a));
}
