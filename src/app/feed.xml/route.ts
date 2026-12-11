import { blogPosts } from "@/data/blogsData";
import { absoluteUrl, siteDescription, siteName, siteUrl } from "@/lib/site";
import { toIsoDate } from "@/lib/seo/schema";

export const dynamic = "force-static";

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

/** RSS feed of on-site writing — linked via `alternates.types` in the root layout. */
export function GET() {
  const items = blogPosts
    .map((post) => {
      const date = toIsoDate(post.publishedAt ?? post.date);
      const url = absoluteUrl(`/blogs/${post.slug}`);
      const description = post.description ?? "";
      return [
        "    <item>",
        `      <title>${escapeXml(post.title)}</title>`,
        `      <link>${escapeXml(url)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(url)}</guid>`,
        description ? `      <description>${escapeXml(description)}</description>` : "",
        date ? `      <pubDate>${new Date(date).toUTCString()}</pubDate>` : "",
        `      <author>rishabh.j.tripathi2903@gmail.com (${escapeXml(siteName)})</author>`,
        ...post.tags.map((tag) => `      <category>${escapeXml(tag)}</category>`),
        "    </item>",
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n");

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    `    <title>${escapeXml(siteName)} — Writing</title>`,
    `    <link>${escapeXml(siteUrl.origin)}/blogs</link>`,
    `    <atom:link href="${escapeXml(absoluteUrl("/feed.xml"))}" rel="self" type="application/rss+xml" />`,
    `    <description>${escapeXml(siteDescription)}</description>`,
    "    <language>en-US</language>",
    items,
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
