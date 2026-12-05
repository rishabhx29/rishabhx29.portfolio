import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

/**
 * Explicit crawler groups.
 *
 * Search engines and AI answer engines are listed separately because they
 * behave differently: the AI group decides whether this site can be cited in a
 * generated answer at all. Omitting them (the default in most `robots.txt`
 * templates) leaves the site out of those answers entirely.
 *
 * `/_next/` is deliberately NOT disallowed: Googlebot needs the CSS and JS
 * chunks under that path to render the page. Blocking them is a common
 * template mistake that degrades rendering-based indexing.
 */
const searchCrawlers = [
  "Googlebot",
  "Googlebot-Image",
  "Bingbot",
  "DuckDuckBot",
  "Applebot",
  "YandexBot",
  "Baiduspider",
];

const aiCrawlers = [
  // OpenAI
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  // Anthropic
  "ClaudeBot",
  "Claude-User",
  "Claude-SearchBot",
  "anthropic-ai",
  // Perplexity
  "PerplexityBot",
  "Perplexity-User",
  // Google and Apple AI surfaces
  "Google-Extended",
  "Applebot-Extended",
  // Common Crawl and other model builders
  "CCBot",
  "cohere-ai",
  "meta-externalagent",
  "Amazonbot",
  "YouBot",
  "MistralAI-User",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: searchCrawlers,
        allow: "/",
        disallow: ["/api/"],
      },
      {
        userAgent: aiCrawlers,
        allow: "/",
        disallow: ["/api/"],
      },
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/"],
      },
    ],
    sitemap: new URL("/sitemap.xml", siteUrl).href,
    host: siteUrl.origin,
  };
}
