import type { MetadataRoute } from "next";
import { blogPosts } from "@/data/blogsData";
import { libraryItems } from "@/data/libraryData";
import { projectsData } from "@/data/projectsData";
import { absoluteUrl } from "@/lib/site";
import { toIsoDate } from "@/lib/seo/schema";

/**
 * Bumped when the static pages (home, experience, resume, contact, playground)
 * change in a way worth re-crawling.
 *
 * `lastModified` used to be `new Date()` on every request, which told Google
 * every URL had changed every time the sitemap was fetched. Engines learn to
 * ignore a `lastmod` that is always "now", so the signal was worth nothing.
 */
const SITE_CONTENT_UPDATED = "2026-12-11";

/** Newest article date, used as the freshness signal for the writing hub. */
function latestPostDate(): string {
  const dates = blogPosts
    .map((post) => toIsoDate(post.updatedAt ?? post.publishedAt ?? post.date))
    .filter((date): date is string => Boolean(date))
    .sort();

  return dates.at(-1) ?? SITE_CONTENT_UPDATED;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUpdated = new Date(SITE_CONTENT_UPDATED);
  const writingUpdated = new Date(latestPostDate());

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: absoluteUrl("/"),
      lastModified: siteUpdated,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: absoluteUrl("/about"),
      lastModified: siteUpdated,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: absoluteUrl("/projects"),
      lastModified: siteUpdated,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: absoluteUrl("/blogs"),
      lastModified: writingUpdated,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: absoluteUrl("/experience"),
      lastModified: siteUpdated,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: absoluteUrl("/pull-requests"),
      lastModified: siteUpdated,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: absoluteUrl("/resume"),
      lastModified: siteUpdated,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: absoluteUrl("/contact"),
      lastModified: siteUpdated,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: absoluteUrl("/playground"),
      lastModified: siteUpdated,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: absoluteUrl("/library"),
      lastModified: siteUpdated,
      changeFrequency: "weekly",
      priority: 0.6,
    },
    {
      url: absoluteUrl("/library/reading"),
      lastModified: siteUpdated,
      changeFrequency: "weekly",
      priority: 0.6,
    },
    {
      url: absoluteUrl("/library/watching"),
      lastModified: siteUpdated,
      changeFrequency: "weekly",
      priority: 0.6,
    },
  ];

  const projectPages: MetadataRoute.Sitemap = projectsData.map((project) => ({
    url: absoluteUrl(`/projects/${project.slug}`),
    lastModified: siteUpdated,
    changeFrequency: "monthly" as const,
    priority: 0.85,
    images: [absoluteUrl(project.src)],
  }));

  const blogPages: MetadataRoute.Sitemap = blogPosts.map((post) => ({
    url: absoluteUrl(`/blogs/${post.slug}`),
    lastModified: new Date(toIsoDate(post.updatedAt ?? post.publishedAt ?? post.date) ?? SITE_CONTENT_UPDATED),
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const libraryPages: MetadataRoute.Sitemap = libraryItems.map((item) => ({
    url: absoluteUrl(`/library/${item.kind}/${item.slug}`),
    lastModified: siteUpdated,
    changeFrequency: "monthly" as const,
    priority: 0.5,
  }));

  return [...staticPages, ...projectPages, ...blogPages, ...libraryPages];
}
