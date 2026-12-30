import { allBlogPosts, blogPosts } from "@/data/blogsData";
import { experiences } from "@/data/experienceData";
import { libraryItems } from "@/data/libraryData";
import { VERIFIED_MERGED_PRS } from "@/data/openSourceFallback";
import { projectsData } from "@/data/projectsData";
import { groupContributions } from "@/lib/contributions";
import { absoluteUrl, siteEducation, siteLocation, siteName, siteSocials, siteTagline, siteUrl } from "@/lib/site";

export const dynamic = "force-static";

/** Renders one authored block as markdown. */
function blockToMarkdown(block: (typeof blogPosts)[number]["content"][number]): string {
  switch (block.type) {
    case "heading":
      return `### ${block.text}`;
    case "paragraph":
      return block.text;
    case "quote":
      return `> ${block.text}`;
    case "list":
      return block.items.map((item) => `- ${item}`).join("\n");
    case "image": {
      const caption = block.caption ? `\n\n_${block.caption}_` : "";
      return `![${block.alt}](${block.src})${caption}`;
    }
    case "links":
      return block.items
        .map((item) => `- [${item.title}](${item.href}): ${item.description}`)
        .join("\n");
    default:
      return "";
  }
}

function profileLines(): string[] {
  const lines: string[] = [
    "## Profile",
    "",
    `${siteName} (handle: rishabhx29) — ${siteTagline}`,
    `- Education: ${siteEducation.degree}, ${siteEducation.university} (${siteEducation.shortName}), ${siteEducation.period}, CGPA ${siteEducation.cgpa}`,
    `- Location: ${siteLocation}`,
    "- Currently building: Todoke",
    `- GitHub: ${siteSocials.github}`,
    `- LinkedIn: ${siteSocials.linkedin}`,
    `- LeetCode: ${siteSocials.leetcode}`,
    `- X: ${siteSocials.x}`,
    `- Buy Me a Coffee: ${siteSocials.buyMeACoffee}`,
    "",
    "## Experience",
    "",
  ];
  for (const role of experiences) {
    lines.push(`- **${role.role}** at ${role.title} (${role.dates}, ${role.location})`);
  }
  lines.push("", "## Reading list", "");
  for (const item of libraryItems) {
    const itemUrl = absoluteUrl(`/library/${item.kind}/${item.slug}`);
    const note = item.note ? ` — ${item.note}` : "";
    lines.push(`- [${item.title}](${itemUrl}) by ${item.subtitle} (${item.status})${note}`);
  }
  lines.push("");
  return lines;
}

function openSourceLines(): string[] {
  const orgs = groupContributions({ merged: VERIFIED_MERGED_PRS });
  const lines = ["## Open Source Contributions", ""];
  for (const org of orgs) {
    lines.push(
      `- **${org.name}**: ${org.counts.merged} merged PR${org.counts.merged === 1 ? "" : "s"} (+${org.diff.additions} / -${org.diff.deletions})`,
    );
  }
  lines.push("");
  return lines;
}

function externalWritingLines(): string[] {
  const externalPosts = allBlogPosts.filter((p) => p.isExternal);
  if (externalPosts.length === 0) return [];
  return [
    "---",
    "",
    "## External Writing",
    "",
    ...externalPosts.map((post) => `- [${post.title}](${post.link}): ${post.description ?? ""}`),
    "",
  ];
}

/**
 * `/llms-full.txt` — the whole corpus in one plain-text document.
 *
 * Answer engines that do retrieval (rather than live crawling) can ingest this
 * in a single fetch, which removes the per-page crawl budget question entirely
 * and keeps the quoted text verbatim instead of summarised.
 */
export function GET() {
  const parts: string[] = [];

  parts.push(`# ${siteName} — full text`);
  parts.push("");
  parts.push(`Source: ${siteUrl.origin}`);
  parts.push("");
  parts.push(...profileLines());

  parts.push("---");
  parts.push("");
  parts.push("## Projects");
  parts.push("");

  for (const project of projectsData) {
    const projectUrl = absoluteUrl(`/projects/${project.slug}`);
    parts.push(`### ${project.title} — ${project.imageTitle}`);
    parts.push("");
    parts.push(`URL: ${projectUrl}`);
    parts.push("");
    parts.push(project.detailedDescription || project.description);
    parts.push("");
    if (project.live) {
      parts.push(`Live: ${project.live}`);
      parts.push("");
    }
    if (project.github) {
      parts.push(`Source: ${project.github}`);
      parts.push("");
    }
  }

  parts.push(...openSourceLines());
  parts.push(...externalWritingLines());

  // Only advertise an articles section while there is on-site writing to list.
  if (blogPosts.length > 0) {
    parts.push("---");
    parts.push("");
    parts.push("## Articles");
    parts.push("");
  }

  for (const post of blogPosts) {
    const postUrl = absoluteUrl(`/blogs/${post.slug}`);
    parts.push(`### ${post.title}`);
    parts.push("");
    parts.push(`URL: ${postUrl}`);
    parts.push(`Published: ${post.publishedAt ?? post.date}`);
    if (post.readingTime) parts.push(`Reading time: ${post.readingTime}`);
    parts.push(`Tags: ${post.tags.join(", ")}`);
    parts.push("");
    if (post.description) {
      parts.push(post.description);
      parts.push("");
    }
    for (const block of post.content) {
      const markdown = blockToMarkdown(block);
      if (markdown) {
        parts.push(markdown);
        parts.push("");
      }
    }
    parts.push("---");
    parts.push("");
  }

  return new Response(parts.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
