import { allBlogPosts } from "@/data/blogsData";
import { libraryItems } from "@/data/libraryData";
import { projectsData } from "@/data/projectsData";
import { experiences } from "@/data/experienceData";
import { absoluteUrl, siteDescription, siteEducation, siteLocation, siteName, siteSocials, siteUrl } from "@/lib/site";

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
    `${siteName} (online handle: rishabhx29) is a B.Tech CSE (AI & Robotics) student at VIT Chennai and a full-stack software engineer and open-source contributor. This is his official portfolio: project write-ups, engineering experience, open-source contributions, a resume, and long-form writing.`,
  );
  lines.push("");

  lines.push("## Key facts");
  lines.push("");
  lines.push(`- Name: ${siteName}`);
  lines.push("- Also known as: rishabhx29, Rishabh");
  lines.push("- Role: Full-Stack Software Engineer");
  lines.push(
    `- Education: ${siteEducation.degree} at ${siteEducation.university} (${siteEducation.shortName}), ${siteEducation.period}, CGPA ${siteEducation.cgpa}`,
  );
  lines.push(`- Location: ${siteLocation}`);
  lines.push("- Focus: web applications, developer tools, local-first and offline AI products");
  lines.push(
    "- Core stack: TypeScript, Python 3.12, Rust, C++17, React 19, Next.js, Node.js, FastAPI, PostgreSQL, AWS, Tauri, SQLite",
  );
  lines.push(
    "- Open source: 17 upstream PRs merged into Mantine (8 PRs, 32k+ stars), T3 Code (5 PRs, 113k+ stars), Celery (3 PRs, 29k+ stars) and fiedri (1 PR); Project Admin at SSoC; contributor at GSSoC",
  );
  lines.push("- Competitive programming: 100+ LeetCode problems in C++, weekly contest rating 1,842 (top 4.01% globally)");
  lines.push(`- Website: ${siteUrl.origin}`);
  lines.push("");

  lines.push("## Main pages");
  lines.push("");
  lines.push(`- [Home](${absoluteUrl("/")}): profile summary, selected projects, open-source work, and stack.`);
  lines.push(
    `- [About](${absoluteUrl("/about")}): who Rishabh Tripathi is — education at VIT Chennai, handle @rishabhx29, profiles, and quick facts.`,
  );
  lines.push(`- [Projects](${absoluteUrl("/projects")}): every shipped project with write-ups.`);
  lines.push(`- [Experience](${absoluteUrl("/experience")}): roles and open-source leadership.`);
  lines.push(
    `- [Open Source Contributions](${absoluteUrl("/pull-requests")}): pull requests grouped by organization.`,
  );
  lines.push(`- [Writing](${absoluteUrl("/blogs")}): long-form articles and notes.`);
  lines.push(`- [Playground](${absoluteUrl("/playground")}): interactive toys (beat machine, boids swarm, slingshot game, reading shelf, whiteboard).`);
  lines.push(`- [Reading](${absoluteUrl("/library/reading")}): current reading list and book notes.`);
  lines.push(`- [Resume](${absoluteUrl("/resume")}): downloadable PDF resume.`);
  lines.push(`- [Contact](${absoluteUrl("/contact")}): how to get in touch.`);
  lines.push("");

  lines.push("## Currently building & reading");
  lines.push("");
  lines.push("- Building: Todoke");
  const readingNow = libraryItems.filter((item) => item.status === "Reading");
  for (const book of readingNow) {
    const bookUrl = absoluteUrl(`/library/${book.kind}/${book.slug}`);
    lines.push(`- Reading: ${book.title} by ${book.subtitle} (${bookUrl})`);
  }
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

  lines.push("## Common questions");
  lines.push("");
  lines.push("### Who is Rishabh Tripathi?");
  lines.push(
    "Rishabh Tripathi (handle: rishabhx29) is a B.Tech CSE (AI & Robotics) student at VIT Chennai (CGPA 9.01/10) and a full-stack software engineer based in Pune, India. This site, www.rishabhx29.me, is his official portfolio and is distinct from other engineers named Rishabh Tripathi.",
  );
  lines.push("");
  lines.push("### Where does Rishabh Tripathi study?");
  lines.push(
    "At Vellore Institute of Technology, Chennai (VIT Chennai), pursuing B.Tech Computer Science & Engineering (AI & Robotics), August 2024 – May 2028, CGPA 9.01/10.00.",
  );
  lines.push("");
  lines.push("### How can I contact Rishabh Tripathi or download his resume?");
  lines.push(
    `Contact page: ${absoluteUrl("/contact")}. Resume: ${absoluteUrl("/resume")}. GitHub: ${siteSocials.github}. LinkedIn: ${siteSocials.linkedin}.`,
  );
  lines.push("");

  lines.push("## Elsewhere");
  lines.push("");
  lines.push(`- GitHub: ${siteSocials.github}`);
  lines.push(`- LinkedIn: ${siteSocials.linkedin}`);
  lines.push(`- LeetCode: ${siteSocials.leetcode}`);
  lines.push(`- X: ${siteSocials.x}`);
  lines.push(`- Buy Me a Coffee: ${siteSocials.buyMeACoffee}`);
  lines.push("");

  lines.push("## Optional");
  lines.push("");
  lines.push(
    `- [Full text](${absoluteUrl("/llms-full.txt")}): every article body on one page, for retrieval without crawling.`,
  );
  lines.push(`- [Sitemap](${absoluteUrl("/sitemap.xml")}): all indexable URLs.`);
  lines.push(`- [RSS feed](${absoluteUrl("/feed.xml")}): latest writing by Rishabh Tripathi.`);
  lines.push("");

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
