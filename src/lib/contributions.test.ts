import { describe, expect, it } from "vitest";

import type { PullRequest } from "./github";
import { groupContributions, pullRequestNumber } from "./contributions";

function makePR(
  id: number,
  repo: string,
  createdAt: string,
  extra: Partial<PullRequest> = {},
): PullRequest {
  return {
    id,
    title: `PR ${id}`,
    url: `https://github.com/${repo}/pull/${id}`,
    repository: { nameWithOwner: repo, stargazerCount: 1000 },
    state: "MERGED",
    createdAt,
    ...extra,
  };
}

describe("groupContributions", () => {
  it("groups merged PRs by repository owner and sums only their diff", () => {
    const orgs = groupContributions({
      merged: [
        makePR(1, "mantinedev/mantine", "2026-01-01", { additions: 120, deletions: 30 }),
        makePR(2, "mantinedev/mantine", "2026-02-01", { additions: 8, deletions: 2 }),
        makePR(3, "pingdotgg/ping", "2026-03-01", { additions: 50, deletions: 5 }),
      ],
      open: [
        makePR(4, "celery/celery", "2026-04-01", {
          state: "OPEN",
          additions: 999,
          deletions: 999,
        }),
      ],
      closed: [
        makePR(5, "mantinedev/mantine", "2026-05-01", {
          state: "CLOSED",
          additions: 999,
          deletions: 999,
        }),
      ],
    });

    expect(orgs.map((org) => org.name)).toEqual(["mantinedev", "pingdotgg"]);
    expect(orgs[0].counts).toEqual({ merged: 2, open: 0, closed: 0 });
    expect(orgs[0].total).toBe(2);
    expect(orgs[0].diff).toEqual({ additions: 128, deletions: 32 });
    expect(orgs[1].diff).toEqual({ additions: 50, deletions: 5 });
  });

  it("leaves out organizations that have no merged PRs", () => {
    const orgs = groupContributions({
      open: [makePR(1, "biomejs/biome", "2026-01-01", { state: "OPEN" })],
      closed: [makePR(2, "zulu/zulu", "2026-01-02", { state: "CLOSED" })],
    });

    expect(orgs).toEqual([]);
  });

  it("deduplicates a merged PR that appears twice", () => {
    const duplicate = makePR(7, "mantinedev/mantine", "2026-01-01", {
      additions: 10,
      deletions: 4,
    });

    const orgs = groupContributions({ merged: [duplicate, { ...duplicate }] });

    expect(orgs).toHaveLength(1);
    expect(orgs[0].counts.merged).toBe(1);
    expect(orgs[0].diff).toEqual({ additions: 10, deletions: 4 });
    expect(orgs[0].pullRequests).toHaveLength(1);
  });

  it("sorts organizations by merged count, then name", () => {
    const orgs = groupContributions({
      merged: [
        makePR(1, "alpha/alpha", "2026-01-01"),
        makePR(2, "beta/beta", "2026-01-01"),
        makePR(3, "beta/beta", "2026-01-02"),
        makePR(4, "zulu/zulu", "2026-01-01"),
      ],
    });

    // beta has 2 merged; alpha and zulu tie, so name breaks the tie.
    expect(orgs.map((org) => org.name)).toEqual(["beta", "alpha", "zulu"]);
  });

  it("orders each organization's merged PRs by most recent activity", () => {
    const orgs = groupContributions({
      merged: [
        makePR(1, "mantinedev/mantine", "2025-01-01"),
        makePR(2, "mantinedev/mantine", "2025-03-01", { mergedAt: "2025-06-01" }),
        makePR(3, "mantinedev/mantine", "2025-05-01"),
      ],
    });

    expect(orgs[0].pullRequests.map((pr) => pr.id)).toEqual([2, 3, 1]);
    expect(orgs[0].pullRequests.map((pr) => pr.status)).toEqual(["merged", "merged", "merged"]);
  });

  it("leaves out PRs in the profile owner's own repositories", () => {
    const orgs = groupContributions({
      merged: [
        makePR(1, "rishabhx29/rishabhx29.portfolio", "2026-01-01"),
        makePR(2, "mantinedev/mantine", "2026-01-02"),
      ],
    });

    expect(orgs.map((org) => org.name)).toEqual(["mantinedev"]);
  });

  it("leaves out organizations whose merged repos all have fewer than 100 stars", () => {
    const orgs = groupContributions({
      merged: [
        makePR(1, "famous/famous", "2026-01-01", {
          repository: { nameWithOwner: "famous/famous", stargazerCount: 12000 },
        }),
        makePR(2, "small/small", "2026-01-02", {
          repository: { nameWithOwner: "small/small", stargazerCount: 99 },
        }),
      ],
    });

    expect(orgs.map((org) => org.name)).toEqual(["famous"]);
  });

  it("keeps an organization when any one merged repo reaches 100 stars", () => {
    const orgs = groupContributions({
      merged: [
        makePR(1, "mixed/tiny", "2026-01-01", {
          repository: { nameWithOwner: "mixed/tiny", stargazerCount: 4 },
        }),
        makePR(2, "mixed/big", "2026-01-02", {
          repository: { nameWithOwner: "mixed/big", stargazerCount: 100 },
        }),
      ],
    });

    expect(orgs).toHaveLength(1);
    expect(orgs[0].total).toBe(2);
    expect(orgs[0].stars).toBe(100);
  });

  it("treats missing diff fields from stale cached payloads as zero", () => {
    const orgs = groupContributions({
      merged: [makePR(1, "mantinedev/mantine", "2026-01-01")],
    });

    expect(orgs[0].diff).toEqual({ additions: 0, deletions: 0 });
  });

  it("returns nothing when no lists have loaded yet", () => {
    expect(groupContributions({})).toEqual([]);
  });
});

describe("pullRequestNumber", () => {
  it("reads the number from a pull request URL", () => {
    expect(pullRequestNumber("https://github.com/mantine/mantine/pull/7321")).toBe("7321");
  });

  it("returns null for a URL that is not a pull request", () => {
    expect(pullRequestNumber("https://github.com/mantine/mantine")).toBeNull();
  });
});
