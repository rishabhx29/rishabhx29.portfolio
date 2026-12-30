/**
 * Single source of truth for site identity and canonical URLs.
 *
 * The deployed site serves `www.rishabhx29.me`; the apex domain answers with a
 * 308 redirect to the `www` host. Every canonical, sitemap entry, Open Graph
 * URL and JSON-LD `@id` must therefore point at the host that actually returns
 * 200 — otherwise each page declares a canonical that redirects somewhere else,
 * which suppresses indexing. `canonicalHost` is the one place to change if the
 * primary domain is ever flipped back to the apex.
 */

const canonicalHost = "www.rishabhx29.me";

const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();

/**
 * Normalises whatever is configured into the canonical origin. Guards against
 * trailing slashes, a missing protocol, and the apex/`www` mismatch that used
 * to ship a redirecting canonical.
 */
function resolveSiteUrl(): URL {
  const raw = configuredUrl && configuredUrl.length > 0 ? configuredUrl : `https://${canonicalHost}`;
  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;

  let parsed: URL;
  try {
    parsed = new URL(withProtocol);
  } catch {
    parsed = new URL(`https://${canonicalHost}`);
  }

  // Force the canonical host so apex and `www` never diverge again.
  parsed.host = canonicalHost;
  parsed.protocol = "https:";
  parsed.pathname = "/";
  parsed.search = "";
  parsed.hash = "";

  return parsed;
}

export const siteUrl = resolveSiteUrl();

/** Absolute URL for a site path. Accepts "/", "/projects", or a full URL. */
export function absoluteUrl(path = "/"): string {
  if (/^https?:\/\//i.test(path)) return path;
  return new URL(path, siteUrl).href;
}

export const siteName = "Rishabh Tripathi";

export const siteShortName = "Rishabh Portfolio";

export const siteHandle = "@rishabhx29";

export const siteTitle = "Rishabh Tripathi Portfolio | VIT Chennai CSE (AI & Robotics)";

export const siteDescription =
  "Rishabh Tripathi (rishabhx29) — B.Tech CSE (AI & Robotics) at VIT Chennai, CGPA 9.01/10. Full-stack engineer; 17 upstream PRs merged into Mantine, T3 Code, Celery and fiedri.";

/** One-line entity summary reused by JSON-LD, llms.txt and social cards. */
export const siteTagline =
  "B.Tech CSE (AI & Robotics) student at VIT Chennai (CGPA 9.01/10) building full-stack, local-first and distributed systems in Rust, Python and TypeScript.";

/** Education facts reused by JSON-LD (`alumniOf`) and llms.txt — keep in sync with the resume. */
export const siteEducation = {
  university: "Vellore Institute of Technology, Chennai",
  shortName: "VIT Chennai",
  degree: "B.Tech, Computer Science & Engineering (AI & Robotics)",
  cgpa: "9.01 / 10.00",
  period: "Aug 2024 – May 2028",
} as const;

export const siteLocation = "Pune, India";

/** Public contact email (mirrors the footer `mailto:`); reused by Person schema. */
export const siteEmail = "rishabh.j.tripathi2903@gmail.com";

export const siteLocale = "en_US";

export const siteLanguage = "en-US";

export const siteSocials = {
  github: "https://github.com/rishabhx29",
  linkedin: "https://www.linkedin.com/in/rishabh-tripathi-728a77317",
  leetcode: "https://leetcode.com/u/Rishabh2903",
  x: "https://x.com/rishabhx29",
  buyMeACoffee: "https://buymeacoffee.com/rishabhx29",
} as const;

export const siteKeywords = [
  "Rishabh",
  "Rishabh portfolio",
  "Rishabh Tripathi",
  "Rishabh Tripathi portfolio",
  "rishabhx29",
  "rishabhx29 portfolio",
  "rishabh developer",
  "full-stack engineer portfolio",
  "software engineer portfolio",
  "Next.js developer portfolio",
  "React developer portfolio",
  "TypeScript engineer",
  "frontend developer portfolio",
  "backend developer portfolio",
  "AlgoForge",
  "Traceon",
  "VeloKey",
  "SerumUI",
  "Tessera",
  "open-source contributor portfolio",
  "SSoC Project Admin",
  "GSSoC Contributor",
  "Rishabh Tripathi VIT Chennai",
  "Rishabh VIT Chennai",
  "Rishabh Tripathi resume",
  "rishabhx29 resume",
  "VIT Chennai CSE",
  "Mantine contributor",
  "Celery contributor",
];

/**
 * Stable `@id` anchors. JSON-LD graphs must reference the same identifiers
 * across pages, or search engines treat each page's entities as unrelated.
 */
export const schemaIds = {
  person: absoluteUrl("/#person"),
  website: absoluteUrl("/#website"),
  organization: absoluteUrl("/#organization"),
  profilePage: absoluteUrl("/#profilepage"),
  aboutPage: absoluteUrl("/about#aboutpage"),
} as const;
