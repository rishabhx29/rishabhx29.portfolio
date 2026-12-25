import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

let fetchContributionCalendar: typeof import("./github").fetchContributionCalendar;
let computeContributionStats: typeof import("./github").computeContributionStats;
let fetchPullRequests: typeof import("./github").fetchPullRequests;
let fetchGithubProfile: typeof import("./github").fetchGithubProfile;
let fetchLatestPush: typeof import("./github").fetchLatestPush;

beforeEach(async () => {
  vi.resetModules();
  const mod = await import("./github");
  fetchContributionCalendar = mod.fetchContributionCalendar;
  computeContributionStats = mod.computeContributionStats;
  fetchPullRequests = mod.fetchPullRequests;
  fetchGithubProfile = mod.fetchGithubProfile;
  fetchLatestPush = mod.fetchLatestPush;
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function stubFetch(payload: unknown, ok = true, contentType: string | null = "application/json") {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({
      ok,
      status: ok ? 200 : 500,
      headers: { get: () => contentType },
      json: async () => payload,
    })),
  );
}

describe("fetchContributionCalendar", () => {
  it("returns the typed calendar when the shape matches", async () => {
    const calendar = {
      totalContributions: 42,
      months: [{ name: "January" }],
      weeks: [{ contributionDays: [{ contributionCount: 3, date: "2026-01-02" }] }],
    };
    stubFetch({ data: { user: { contributionsCollection: { contributionCalendar: calendar } } } });

    await expect(fetchContributionCalendar()).resolves.toEqual(calendar);
  });

  it("resolves null when the route answers with the offline fallback", async () => {
    stubFetch({ data: null, message: "Offline / Fallback mode", fallback: true });

    await expect(fetchContributionCalendar()).resolves.toBeNull();
  });

  it("resolves null on a non-JSON or error response", async () => {
    stubFetch("<html>boom</html>", false, "text/html");
    await expect(fetchContributionCalendar()).resolves.toBeNull();

    stubFetch("nope", true, null);
    await expect(fetchContributionCalendar()).resolves.toBeNull();
  });

  it("resolves null when the network itself fails", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("offline"); }));

    await expect(fetchContributionCalendar()).resolves.toBeNull();
  });
});

describe("fetchPullRequests", () => {
  const makePR = (id: number, title: string, repo: string, createdAt: string) => ({
    id,
    title,
    url: `https://github.com/${repo}/pull/${id}`,
    repository: { nameWithOwner: repo, stargazerCount: 1000 },
    state: "MERGED",
    createdAt,
  });

  it("extracts, filters the excluded repo PR, and sorts newest first", async () => {
    const old = makePR(1, "Fix bug", "upstream/repo", "2025-01-01");
    const excluded = makePR(2, "Main", "rishabhx29/flexprice-storybook", "2026-01-01");
    const newest = makePR(3, "Add feature", "upstream/repo", "2026-06-01");
    stubFetch({ data: { search: { edges: [{ node: old }, { node: excluded }, null, { node: newest }] } } });

    const prs = await fetchPullRequests("merged");

    expect(prs).toEqual([newest, old]);
  });

  it("filters out codebuff PRs", async () => {
    const kept = makePR(1, "Fix bug", "upstream/repo", "2025-01-01");
    const codebuff = makePR(2, "Add feature", "CodebuffAI/codebuff", "2026-06-01");
    stubFetch({ data: { search: { edges: [{ node: kept }, { node: codebuff }] } } });

    const prs = await fetchPullRequests("merged");

    expect(prs).toEqual([kept]);
  });

  it("resolves null when search edges are missing (fallback payload)", async () => {
    stubFetch({ data: null, fallback: true });

    await expect(fetchPullRequests("open")).resolves.toBeNull();
  });
});

describe("fetchGithubProfile", () => {
  it("parses GraphQL user profile and pinned repos when /api/github responds", async () => {
    stubFetch({
      data: {
        user: {
          name: "Rishabh Tripathi",
          login: "rishabhx29",
          avatarUrl: "https://avatars.githubusercontent.com/u/1?v=4",
          bio: "Building local-first tools",
          location: "Pune, India",
          followers: { totalCount: 42 },
          following: { totalCount: 15 },
          repositories: { totalCount: 28 },
          contributionsCollection: { contributionCalendar: { totalContributions: 610 } },
          pinnedItems: {
            nodes: [
              {
                name: "tessera",
                url: "https://github.com/rishabhx29/tessera",
                stargazerCount: 19,
                primaryLanguage: { name: "Rust", color: "#dea584" },
              },
            ],
          },
        },
      },
    });

    await expect(fetchGithubProfile()).resolves.toEqual({
      name: "Rishabh Tripathi",
      login: "rishabhx29",
      avatarUrl: "https://avatars.githubusercontent.com/u/1?v=4",
      bio: "Building local-first tools",
      location: "Pune, India",
      followers: 42,
      following: 15,
      publicRepos: 28,
      totalContributions: 610,
      pinnedRepos: [
        {
          name: "tessera",
          url: "https://github.com/rishabhx29/tessera",
          stargazerCount: 19,
          primaryLanguage: { name: "Rust", color: "#dea584" },
        },
      ],
    });
  });

  it("falls back to public REST profile when /api/github returns fallback", async () => {
    const fetchMock = vi.fn(async (input: string) => {
      if (input === "/api/github") {
        return {
          ok: true,
          status: 200,
          headers: { get: () => "application/json" },
          json: async () => ({ data: null, fallback: true }),
        };
      }
      if (input === "https://api.github.com/users/rishabhx29") {
        return {
          ok: true,
          status: 200,
          headers: { get: () => "application/json" },
          json: async () => ({
            name: "Rishabh Tripathi",
            login: "rishabhx29",
            avatar_url: "https://avatars.githubusercontent.com/u/1?v=4",
            bio: "Full-stack engineer",
            location: "India",
            followers: 37,
            following: 12,
            public_repos: 24,
          }),
        };
      }
      return {
        ok: true,
        status: 200,
        headers: { get: () => "application/json" },
        json: async () => [
          {
            name: "forked-repo",
            html_url: "https://github.com/rishabhx29/forked-repo",
            stargazers_count: 99,
            language: "TypeScript",
            fork: true,
          },
          {
            name: "Traceon",
            html_url: "https://github.com/rishabhx29/Traceon",
            stargazers_count: 14,
            language: "TypeScript",
            fork: false,
          },
        ],
      };
    });
    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchGithubProfile()).resolves.toEqual({
      name: "Rishabh Tripathi",
      login: "rishabhx29",
      avatarUrl: "https://avatars.githubusercontent.com/u/1?v=4",
      bio: "Full-stack engineer",
      location: "India",
      followers: 37,
      following: 12,
      publicRepos: 24,
      totalContributions: null,
      pinnedRepos: [
        {
          name: "Traceon",
          url: "https://github.com/rishabhx29/Traceon",
          stargazerCount: 14,
          primaryLanguage: { name: "TypeScript", color: null },
        },
      ],
    });
  });

  it("resolves null when both /api/github and REST fail", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("offline"); }));

    await expect(fetchGithubProfile()).resolves.toBeNull();
  });
});

describe("fetchLatestPush", () => {
  it("returns the latest pushed repo from GraphQL when available", async () => {
    stubFetch({
      data: {
        user: {
          repositories: {
            nodes: [
              {
                name: "todoke",
                url: "https://github.com/rishabhx29/todoke",
                pushedAt: "2026-12-25T12:00:00Z",
              },
            ],
          },
        },
      },
    });

    await expect(fetchLatestPush()).resolves.toEqual({
      repo: "todoke",
      url: "https://github.com/rishabhx29/todoke",
      pushedAt: "2026-12-25T12:00:00Z",
    });
  });

  it("falls back to REST when /api/github returns fallback", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string) => {
        if (input === "/api/github") {
          return {
            ok: true,
            status: 200,
            headers: { get: () => "application/json" },
            json: async () => ({ data: null, fallback: true }),
          };
        }
        return {
          ok: true,
          status: 200,
          headers: { get: () => "application/json" },
          json: async () => [
            {
              name: "todoke",
              html_url: "https://github.com/rishabhx29/todoke",
              pushed_at: "2026-12-25T12:00:00Z",
            },
          ],
        };
      }),
    );

    await expect(fetchLatestPush()).resolves.toEqual({
      repo: "todoke",
      url: "https://github.com/rishabhx29/todoke",
      pushedAt: "2026-12-25T12:00:00Z",
    });
  });
});

describe("computeContributionStats", () => {
  it("returns zeros and null busiestDay when empty or all zero", () => {
    expect(computeContributionStats([])).toEqual({
      currentStreak: 0,
      longestStreak: 0,
      busiestDay: null,
    });

    expect(
      computeContributionStats([
        {
          contributionDays: [
            { date: "2026-12-24", contributionCount: 0 },
            { date: "2026-12-25", contributionCount: 0 },
          ],
        },
      ]),
    ).toEqual({
      currentStreak: 0,
      longestStreak: 0,
      busiestDay: null,
    });
  });

  it("computes longest streak, busiest day, and preserves active streak when today is 0", () => {
    const stats = computeContributionStats([
      {
        contributionDays: [
          { date: "2026-12-18", contributionCount: 4 },
          { date: "2026-12-19", contributionCount: 12 },
          { date: "2026-12-20", contributionCount: 3 },
          { date: "2026-12-21", contributionCount: 1 },
          { date: "2026-12-22", contributionCount: 0 },
        ],
      },
      {
        contributionDays: [
          { date: "2026-12-23", contributionCount: 2 },
          { date: "2026-12-24", contributionCount: 12 },
          { date: "2026-12-25", contributionCount: 0 },
        ],
      },
    ]);

    expect(stats).toEqual({
      currentStreak: 2,
      longestStreak: 4,
      busiestDay: { count: 12, date: "2026-12-24" },
    });
  });

  it("counts today in currentStreak when today has contributions", () => {
    const stats = computeContributionStats([
      {
        contributionDays: [
          { date: "2026-12-22", contributionCount: 0 },
          { date: "2026-12-23", contributionCount: 1 },
          { date: "2026-12-24", contributionCount: 5 },
          { date: "2026-12-25", contributionCount: 3 },
        ],
      },
    ]);

    expect(stats).toEqual({
      currentStreak: 3,
      longestStreak: 3,
      busiestDay: { count: 5, date: "2026-12-24" },
    });
  });
});
