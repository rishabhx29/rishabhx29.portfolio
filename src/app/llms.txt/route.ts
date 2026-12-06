import { allBlogPosts } from "@/data/blogsData";
import { projectsData } from "@/data/projectsData";
import { experiences } from "@/data/experienceData";
import { absoluteUrl, siteDescription, siteName, siteSocials, siteUrl } from "@/lib/site";

export const dynamic = "force-static";

/**
 * `/llms.txt` — the llmstxt.org convention.
 *
 * Search crawlers read HTML; answer engines (ChatGPT, Claude, Perplexity,
 * Gemini) increasingly look for a curated markdown map first. This route gives
 * them one page with the canonical name, what the site is about, and stable
 * links, so citations point at real URLs instead of a model's paraphrase.
 */
export function GET() {
  const lines: string[] = [];

  lines.push(`# ${siteName}`);
  lines.push("");
  lines.push(`> ${siteDescription}`);
  lines.push("");
  lines.push(
    `${siteName} (online handle: rishabhx29) is a full-stack software engineer and open-source contributor. This is his official portfolio: project write-ups, engineering experience, open-source contributions, a resume, and long-form writing.`,
  );
  lines.push("");

  lines.push("## Key facts");
  lines.push("");
  lines.push(`- Name: ${siteName}`);
  lines.push("- Also known as: rishabhx29, Rishabh");
  lines.push("- Role: Full-Stack Software Engineer");
  lines.push("- Focus: web applications, developer tools, local-first and offline AI products");
  lines.push(
    "- Core stack: React, Next.js, TypeScript, Node.js, Tailwind CSS, Rust, Tauri, Electron, SQLite",
  );
  lines.push("- Open source: Project Admin at SSoC, contributor at GSSoC, PRs to Joplin and Sugar Labs Music Blocks");
  lines.push(`- Website: ${siteUrl.origin}`);
  lines.push("");

  lines.push("## Main pages");
  lines.push("");
  lines.push(`- [Home](${absoluteUrl("/")}): profile summary, selected projects, open-source work, and stack.`);
  lines.push(`- [Projects](${absoluteUrl("/projects")}): every shipped project with write-ups.`);
  lines.push(`- [Experience](${absoluteUrl("/experience")}): roles and open-source leadership.`);
  lines.push(
    `- [Open Source Contributions](${absoluteUrl("/pull-requests")}): pull requests grouped by organization.`,
  );
  lines.push(`- [Writing](${absoluteUrl("/blogs")}): long-form articles and notes.`);
  lines.push(`- [Resume](${absoluteUrl("/resume")}): downloadable PDF resume.`);
  lines.push(`- [Contact](${absoluteUrl("/contact")}): how to get in touch.`);
  lines.push("");

  lines.push("## Projects");
  lines.push("");
  for (const project of projectsData) {
    const summary = project.detailedDescription || project.description;
    const projectUrl = absoluteUrl(`/projects/${project.slug}`);
    lines.push(`- [${project.title}](${projectUrl}): ${summary}`);
    if (project.live) lines.push(`  - Live: ${project.live}`);
    if (project.github) lines.push(`  - Source: ${project.github}`);
  }
  lines.push("");

  lines.push("## Writing");
  lines.push("");
  for (const post of allBlogPosts) {
    const url = post.isExternal ? post.link : absoluteUrl(post.link);
    const note = post.description ? `: ${post.description}` : "";
    lines.push(`- [${post.title}](${url})${note}`);
  }
  lines.push("");

  lines.push("## Experience");
  lines.push("");
  for (const role of experiences) {
    lines.push(`- ${role.role} at ${role.title}`);
  }
  lines.push("");

  lines.push("## Elsewhere");
  lines.push("");
  lines.push(`- GitHub: ${siteSocials.github}`);
  lines.push(`- LinkedIn: ${siteSocials.linkedin}`);
  lines.push(`- X: ${siteSocials.x}`);
  lines.push("");

  lines.push("## Optional");
  lines.push("");
  lines.push(
    `- [Full text](${absoluteUrl("/llms-full.txt")}): every article body on one page, for retrieval without crawling.`,
  );
  lines.push(`- [Sitemap](${absoluteUrl("/sitemap.xml")}): all indexable URLs.`);
  lines.push("");

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
