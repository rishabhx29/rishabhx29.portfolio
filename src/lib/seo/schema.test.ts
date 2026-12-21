import { describe, expect, it } from "vitest";
import type { Blog } from "@/data/blogsData";
import {
  blogPostingNode,
  breadcrumbNode,
  collectionPageNode,
  countWords,
  faqPageNode,
  graph,
  personNode,
  toIsoDate,
  toIsoDuration,
  webPageNode,
} from "./schema";

const samplePost: Blog = {
  title: "A sample post",
  date: "Jul 2026",
  publishedAt: "2026-07-14",
  claps: 12,
  tags: ["Open Source", "Testing"],
  link: "/blogs/sample",
  isExternal: false,
  slug: "sample",
  description: "A short description.",
  readingTime: "12 min read",
  content: [
    { type: "paragraph", text: "One two three four." },
    { type: "heading", text: "A heading" },
    { type: "list", items: ["alpha", "beta gamma"] },
  ],
};

describe("toIsoDate", () => {
  it("passes through full ISO dates", () => {
    expect(toIsoDate("2026-07-14")).toBe("2026-07-14");
  });

  it("resolves a month label to the first of that month", () => {
    expect(toIsoDate("Jul 2026")).toBe("2026-07-01");
    expect(toIsoDate("Feb 2025")).toBe("2025-02-01");
  });

  it("is case insensitive", () => {
    expect(toIsoDate("december 2024")).toBe("2024-12-01");
  });

  it("returns undefined for unparseable labels", () => {
    expect(toIsoDate("sometime last year")).toBeUndefined();
    expect(toIsoDate("Foo 2026")).toBeUndefined();
  });
});

describe("toIsoDuration", () => {
  it("converts a reading-time label", () => {
    expect(toIsoDuration("12 min read")).toBe("PT12M");
  });

  it("returns undefined when absent", () => {
    expect(toIsoDuration(undefined)).toBeUndefined();
    expect(toIsoDuration("a while")).toBeUndefined();
  });
});

describe("countWords", () => {
  it("counts paragraph, heading and list text", () => {
    // "One two three four." (4) + "A heading" (2) + "alpha beta gamma" (3)
    expect(countWords(samplePost)).toBe(9);
  });

  it("is zero for posts without a body", () => {
    expect(countWords({ ...samplePost, content: undefined })).toBe(0);
  });
});

describe("blogPostingNode", () => {
  const url = "https://www.rishabhx29.me/blogs/sample";
  const node = blogPostingNode({ post: samplePost, url });

  it("emits the properties Article rich results require", () => {
    expect(node["@type"]).toBe("BlogPosting");
    expect(node.headline).toBe(samplePost.title);
    expect(node.description).toBe(samplePost.description);
    expect(node.datePublished).toBe("2026-07-14");
    expect(node.dateModified).toBe("2026-07-14");
    expect(node.author).toEqual({ "@id": expect.stringContaining("#person") });
    expect(node.publisher).toEqual({ "@id": expect.stringContaining("#organization") });
    expect(node.mainEntityOfPage).toEqual({ "@type": "WebPage", "@id": url });
  });

  it("includes word count and reading duration", () => {
    expect(node.wordCount).toBe(9);
    expect(node.timeRequired).toBe("PT12M");
  });

  it("anchors the node with a stable @id", () => {
    expect(node["@id"]).toBe(`${url}#article`);
  });

  it("omits wordCount when there is no body", () => {
    const empty = blogPostingNode({
      post: { ...samplePost, content: undefined },
      url,
    });
    expect(empty.wordCount).toBeUndefined();
  });
});

describe("breadcrumbNode", () => {
  it("always starts at the home crumb", () => {
    const node = breadcrumbNode([{ name: "Projects", path: "/projects" }]);
    const items = node.itemListElement as { position: number; name: string }[];

    expect(items).toHaveLength(2);
    expect(items[0]).toMatchObject({ position: 1, name: "Home" });
    expect(items[1]).toMatchObject({ position: 2, name: "Projects" });
  });

  it("numbers positions consecutively", () => {
    const node = breadcrumbNode([
      { name: "Projects", path: "/projects" },
      { name: "Traceon", path: "/projects/traceon" },
    ]);
    const items = node.itemListElement as { position: number }[];

    expect(items.map((item) => item.position)).toEqual([1, 2, 3]);
  });
});

describe("collectionPageNode", () => {
  it("reports the item count and orders items from 1", () => {
    const node = collectionPageNode({
      name: "Writing",
      description: "Notes",
      path: "/blogs",
      listName: "Articles",
      items: [
        { name: "First", url: "https://www.rishabhx29.me/blogs/first" },
        { name: "Second", url: "https://www.rishabhx29.me/blogs/second" },
      ],
    });

    const list = node.mainEntity as { numberOfItems: number; itemListElement: { position: number }[] };
    expect(list.numberOfItems).toBe(2);
    expect(list.itemListElement.map((item) => item.position)).toEqual([1, 2]);
  });
});

describe("personNode", () => {
  const node = personNode();

  it("identifies the VIT Chennai education for entity disambiguation", () => {
    const alumniOf = node.alumniOf as { "@type": string; name: string };
    expect(alumniOf["@type"]).toBe("CollegeOrUniversity");
    expect(alumniOf.name).toContain("Vellore Institute of Technology");
  });

  it("does not claim a stale employer", () => {
    expect(node.worksFor).toBeUndefined();
  });

  it("disambiguates from other people with the same name", () => {
    expect(node.disambiguatingDescription).toContain("VIT Chennai");
    expect(node.disambiguatingDescription).toContain("rishabhx29");
    const alternateName = node.alternateName as string[];
    expect(alternateName).toContain("Rishabh Tripathi VIT Chennai");
    expect(node.email).toContain("@gmail.com");
  });

  it("links every public profile via sameAs", () => {
    const sameAs = node.sameAs as string[];
    expect(sameAs).toContain("https://github.com/rishabhx29");
    expect(sameAs).toContain("https://leetcode.com/u/Rishabh2903");
    expect(sameAs.some((url) => url.includes("linkedin.com"))).toBe(true);
  });
});

describe("graph", () => {
  it("wraps nodes in a schema.org @graph", () => {
    const doc = graph([{ "@type": "Thing" }]);

    expect(doc["@context"]).toBe("https://schema.org");
    expect(doc["@graph"]).toHaveLength(1);
  });

  it("round-trips through JSON without undefined values leaking", () => {
    const serialised = JSON.stringify(graph([blogPostingNode({ post: samplePost, url: "https://www.rishabhx29.me/blogs/sample" })]));
    expect(serialised).not.toContain("undefined");
    expect(JSON.parse(serialised)["@context"]).toBe("https://schema.org");
  });
});

describe("webPageNode and faqPageNode", () => {
  it("builds a WebPage node linked to the shared @id graph", () => {
    const node = webPageNode({
      name: "Playground",
      description: "Interactive toys.",
      path: "/playground",
    });
    expect(node["@type"]).toBe("WebPage");
    expect(node["@id"]).toBe("https://www.rishabhx29.me/playground#webpage");
    expect(node.isPartOf).toEqual({ "@id": "https://www.rishabhx29.me/#website" });
    expect(node.about).toEqual({ "@id": "https://www.rishabhx29.me/#person" });
  });

  it("builds a FAQPage node with Question and acceptedAnswer entries", () => {
    const node = faqPageNode("/about", [
      { question: "Who is Rishabh?", answer: "A developer." },
    ]);
    expect(node["@type"]).toBe("FAQPage");
    const entities = node.mainEntity as { "@type": string; name: string; acceptedAnswer: { "@type": string; text: string } }[];
    expect(entities).toHaveLength(1);
    expect(entities[0]).toMatchObject({
      "@type": "Question",
      name: "Who is Rishabh?",
      acceptedAnswer: { "@type": "Answer", text: "A developer." },
    });
  });
});
