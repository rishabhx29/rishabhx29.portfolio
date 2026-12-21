/**
 * Structured-data builders.
 *
 * Every JSON-LD node on the site is produced here so that `@id` values, entity
 * names and URLs stay identical across pages. Google and the AI answer engines
 * resolve entities by `@id`; if the Person node is described differently on the
 * homepage and on a blog post, they are treated as two unrelated people and
 * none of the signals accumulate.
 *
 * Nodes are plain objects rather than `schema-dts` generics at the call site,
 * because a `@graph` mixes many types. `schema.test.ts` type-checks each
 * builder against the `schema-dts` definitions instead, which catches typos in
 * property names at test time without contorting the builders.
 */

import { absoluteUrl, schemaIds, siteDescription, siteEducation, siteEmail, siteHandle, siteLanguage, siteName, siteShortName, siteSocials, siteUrl, siteTagline } from "@/lib/site";
import type { Blog } from "@/data/blogsData";

export type SchemaNode = Record<string, unknown>;

export interface JsonLdGraph {
  "@context": "https://schema.org";
  "@graph": SchemaNode[];
}

/** Wraps nodes in a single `@graph` document with the schema.org context. */
export function graph(nodes: SchemaNode[]): JsonLdGraph {
  return { "@context": "https://schema.org", "@graph": nodes };
}

const PUBLISHER_NAME = siteShortName;

const absolute = (path: string) => absoluteUrl(path);

/* ------------------------------------------------------------------ people */

export function personNode(): SchemaNode {
  return {
    "@type": "Person",
    "@id": schemaIds.person,
    name: siteName,
    givenName: "Rishabh",
    familyName: "Tripathi",
    alternateName: [
      "Rishabh",
      "rishabhx29",
      "Rishabh Tripathi Portfolio",
      "Rishabh VIT Chennai",
      "Rishabh Tripathi VIT Chennai",
    ],
    // Several unrelated engineers share this name; pin this entity to the
    // VIT Chennai student so answer engines stop merging them into one person.
    disambiguatingDescription:
      "B.Tech CSE (AI & Robotics) student at VIT Chennai, known online as rishabhx29 — distinct from other people named Rishabh Tripathi.",
    url: siteUrl.origin,
    email: siteEmail,
    identifier: {
      "@type": "PropertyValue",
      propertyID: "handle",
      value: "rishabhx29",
    },
    mainEntityOfPage: schemaIds.profilePage,
    image: {
      "@type": "ImageObject",
      "@id": absolute("/Rishabh-Avatar.jpg#image"),
      url: absolute("/Rishabh-Avatar.jpg"),
      caption: `${siteName} — full-stack software engineer`,
    },
    jobTitle: "Full-Stack Software Engineer",
    description: siteTagline,
    knowsAbout: [
      "Full-Stack Web Development",
      "Software Engineering",
      "React",
      "Next.js",
      "TypeScript",
      "JavaScript",
      "Node.js",
      "Tailwind CSS",
      "Rust",
      "Python",
      "Amazon Web Services (AWS)",
      "System Design",
      "Competitive Programming",
      "Data Structures and Algorithms",
      "Open Source Software",
      "System Architecture",
      "Large Language Model Integration",
    ],
    hasOccupation: {
      "@type": "Occupation",
      name: "Full-Stack Software Engineer",
      occupationalCategory: "15-1254.00",
      skills: "React, Next.js, TypeScript, Node.js, Rust, Python, Tailwind CSS, AWS",
    },
    // Education, not current employment: the Ecera internship ended in Aug 2026,
    // so `worksFor` would make answer engines report a stale employer.
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: siteEducation.university,
      alternateName: siteEducation.shortName,
      description: `${siteEducation.degree}, ${siteEducation.period}, CGPA ${siteEducation.cgpa}`,
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: "Pune",
      addressRegion: "Maharashtra",
      addressCountry: "IN",
    },
    award: [
      "Smart India Hackathon 2025",
      "GitHub Pull Shark",
      "GitHub Pair Extraordinaire",
    ],
    sameAs: [siteSocials.github, siteSocials.linkedin, siteSocials.leetcode, siteSocials.x],
  };
}

/** Publishing entity behind the site. Article rich results need a `logo`. */
export function organizationNode(): SchemaNode {
  return {
    "@type": "Organization",
    "@id": schemaIds.organization,
    name: PUBLISHER_NAME,
    alternateName: ["rishabhx29", siteName],
    url: siteUrl.origin,
    logo: {
      "@type": "ImageObject",
      "@id": absolute("/icon.png#logo"),
      url: absolute("/icon.png"),
      width: 512,
      height: 512,
      caption: `${PUBLISHER_NAME} logo`,
    },
    founder: { "@id": schemaIds.person },
    sameAs: [siteSocials.github, siteSocials.linkedin, siteSocials.leetcode, siteSocials.x],
  };
}

export function websiteNode(): SchemaNode {
  return {
    "@type": "WebSite",
    "@id": schemaIds.website,
    url: siteUrl.origin,
    name: PUBLISHER_NAME,
    alternateName: [
      "Rishabh Tripathi Portfolio",
      "rishabhx29 Portfolio",
      "Rishabh Developer Portfolio",
      "Rishabh's Portfolio",
    ],
    description: siteDescription,
    inLanguage: siteLanguage,
    publisher: { "@id": schemaIds.organization },
    author: { "@id": schemaIds.person },
    copyrightHolder: { "@id": schemaIds.person },
  };
}

export function profilePageNode(): SchemaNode {
  return {
    "@type": "ProfilePage",
    "@id": schemaIds.profilePage,
    url: siteUrl.origin,
    name: `${siteName} — Full-Stack Software Engineer`,
    description: siteDescription,
    isPartOf: { "@id": schemaIds.website },
    about: { "@id": schemaIds.person },
    mainEntity: { "@id": schemaIds.person },
    inLanguage: siteLanguage,
    primaryImageOfPage: { "@id": absolute("/Rishabh-Avatar.jpg#image") },
    dateModified: "2026-12-20",
  };
}

/** Dedicated identity page at `/about` — the landing target for name searches. */
export function aboutPageNode(): SchemaNode {
  const url = absolute("/about");
  return {
    "@type": "AboutPage",
    "@id": schemaIds.aboutPage,
    url,
    name: `About ${siteName} — Rishabh Tripathi, VIT Chennai`,
    description: siteDescription,
    isPartOf: { "@id": schemaIds.website },
    about: { "@id": schemaIds.person },
    mainEntity: { "@id": schemaIds.person },
    inLanguage: siteLanguage,
    dateModified: "2026-12-20",
  };
}

export interface WebPageInput {
  name: string;
  description: string;
  path: string;
}

/** Generic WebPage node wired into the shared `@id` graph. */
export function webPageNode({ name, description, path }: WebPageInput): SchemaNode {
  const url = absolute(path);
  return {
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    url,
    name,
    description,
    inLanguage: siteLanguage,
    isPartOf: { "@id": schemaIds.website },
    about: { "@id": schemaIds.person },
    author: { "@id": schemaIds.person },
    dateModified: "2026-12-20",
  };
}

export interface FaqItem {
  question: string;
  answer: string;
}

/** FAQPage node for answer-engine / rich-result extraction. Must match visible text. */
export function faqPageNode(path: string, items: readonly FaqItem[]): SchemaNode {
  const url = absolute(path);
  return {
    "@type": "FAQPage",
    "@id": `${url}#faq`,
    url,
    inLanguage: siteLanguage,
    isPartOf: { "@id": schemaIds.website },
    about: { "@id": schemaIds.person },
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

/* ------------------------------------------------------------ navigation */

export interface Crumb {
  name: string;
  /** Site-relative path, e.g. "/projects". */
  path: string;
}

/**
 * BreadcrumbList for a trail. Always seed it with the home crumb so the trail
 * starts at the root — a trail that starts mid-site is ignored.
 */
export function breadcrumbNode(crumbs: Crumb[]): SchemaNode {
  const trail: Crumb[] = [{ name: "Home", path: "/" }, ...crumbs];

  return {
    "@type": "BreadcrumbList",
    "@id": `${absolute(trail[trail.length - 1].path)}#breadcrumb`,
    itemListElement: trail.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: absolute(crumb.path),
    })),
  };
}

/* ---------------------------------------------------------------- articles */

const MONTHS = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
];

/**
 * Blog posts are authored with human dates ("Jul 2026"). Schema.org needs a
 * full ISO 8601 date, so a month-only label resolves to the first of that month.
 * Posts that need an exact day carry `publishedAt` instead.
 */
export function toIsoDate(label: string): string | undefined {
  if (/^\d{4}-\d{2}-\d{2}/.test(label)) return label;

  const match = label.trim().match(/^([A-Za-z]+)\s+(\d{4})$/);
  if (!match) return undefined;

  // Match on the three-letter prefix so both "Jul" and "July" resolve.
  const key = match[1].toLowerCase().slice(0, 3);
  const monthIndex = MONTHS.findIndex((name) => name.startsWith(key));
  if (monthIndex === -1) return undefined;

  return `${match[2]}-${String(monthIndex + 1).padStart(2, "0")}-01`;
}

/** "12 min read" → "PT12M" (schema.org `timeRequired`). */
export function toIsoDuration(readingTime?: string): string | undefined {
  const match = readingTime?.match(/(\d+)\s*min/i);
  return match ? `PT${match[1]}M` : undefined;
}

/** Plain-text word count of a post body, used for `wordCount`. */
export function countWords(post: Blog): number {
  if (!post.content) return 0;

  return post.content.reduce((total, block) => {
    if (block.type === "list") return total + block.items.join(" ").split(/\s+/).filter(Boolean).length;
    if (block.type === "links") {
      return total + block.items.map((item) => `${item.title} ${item.description}`).join(" ").split(/\s+/).filter(Boolean).length;
    }
    if (block.type === "image") return total + (block.caption ?? "").split(/\s+/).filter(Boolean).length;
    return total + block.text.split(/\s+/).filter(Boolean).length;
  }, 0);
}

export interface BlogPostingInput {
  post: Blog;
  /** Absolute URL of the article page. */
  url: string;
  imageUrl?: string;
}

export function blogPostingNode({ post, url, imageUrl }: BlogPostingInput): SchemaNode {
  const published = toIsoDate(post.publishedAt ?? post.date);
  const description = post.description ?? `Notes by ${siteName}: ${post.title}`;
  const words = countWords(post);
  const duration = toIsoDuration(post.readingTime);

  const node: SchemaNode = {
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    headline: post.title,
    name: post.title,
    description,
    inLanguage: siteLanguage,
    author: { "@id": schemaIds.person },
    publisher: { "@id": schemaIds.organization },
    isPartOf: { "@id": schemaIds.website },
    image: imageUrl ? [imageUrl] : [absolute("/opengraph-image")],
    keywords: post.tags.join(", "),
    articleSection: post.tags[0],
    commentCount: post.claps,
    interactionStatistic: {
      "@type": "InteractionCounter",
      interactionType: "https://schema.org/LikeAction",
      userInteractionCount: post.claps,
    },
  };

  if (published) {
    node.datePublished = published;
    // Posts are not edited after publishing, so dateModified mirrors it unless
    // an explicit `updatedAt` exists.
    node.dateModified = toIsoDate(post.updatedAt ?? post.publishedAt ?? post.date) ?? published;
  }
  if (words > 0) node.wordCount = words;
  if (duration) node.timeRequired = duration;

  return node;
}

/* ---------------------------------------------------------------- projects */

export interface SoftwareApplicationInput {
  title: string;
  description: string;
  slug: string;
  imageUrl?: string;
  liveUrl?: string;
  repoUrl?: string;
  technologies?: string[];
}

export function softwareApplicationNode({
  title,
  description,
  slug,
  imageUrl,
  liveUrl,
  repoUrl,
  technologies,
}: SoftwareApplicationInput): SchemaNode {
  const url = absolute(`/projects/${slug}`);

  const node: SchemaNode = {
    "@type": "SoftwareApplication",
    "@id": `${url}#software`,
    name: title,
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    description,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Web, Windows",
    author: { "@id": schemaIds.person },
    creator: { "@id": schemaIds.person },
    isPartOf: { "@id": schemaIds.website },
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
    },
  };

  if (imageUrl) node.image = imageUrl;
  if (liveUrl) node.installUrl = liveUrl;
  if (repoUrl) node.codeRepository = repoUrl;
  if (technologies?.length) {
    node.keywords = technologies.join(", ");
    node.softwareRequirements = technologies.join(", ");
  }

  return node;
}

/* -------------------------------------------------------------- collections */

export interface CollectionPageInput {
  name: string;
  description: string;
  path: string;
  items: { name: string; url: string; description?: string }[];
  itemType?: "BlogPosting" | "SoftwareApplication";
  /** Name of the list itself, e.g. "Blog posts". */
  listName: string;
}

export function collectionPageNode({
  name,
  description,
  path,
  items,
  itemType = "BlogPosting",
  listName,
}: CollectionPageInput): SchemaNode {
  const url = absolute(path);

  return {
    "@type": "CollectionPage",
    "@id": `${url}#collection`,
    url,
    name,
    description,
    inLanguage: siteLanguage,
    isPartOf: { "@id": schemaIds.website },
    about: { "@id": schemaIds.person },
    author: { "@id": schemaIds.person },
    mainEntity: {
      "@type": "ItemList",
      "@id": `${url}#itemlist`,
      name: listName,
      numberOfItems: items.length,
      itemListOrder: "https://schema.org/ItemListOrderDescending",
      itemListElement: items.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        url: item.url,
        item:
          itemType === "BlogPosting"
            ? {
                "@type": "BlogPosting",
                "@id": `${item.url}#article`,
                headline: item.name,
                description: item.description,
                url: item.url,
                author: { "@id": schemaIds.person },
              }
            : {
                "@type": "SoftwareApplication",
                "@id": `${item.url}#software`,
                name: item.name,
                description: item.description,
                url: item.url,
                author: { "@id": schemaIds.person },
              },
      })),
    },
  };
}

/** Contact-point detail reused by the contact page. */
export function contactPageNode(path = "/contact"): SchemaNode {
  const url = absolute(path);
  return {
    "@type": "ContactPage",
    "@id": `${url}#contactpage`,
    url,
    name: `Contact ${siteName}`,
    description: `Contact details and enquiry form for ${siteName} (${siteHandle}).`,
    inLanguage: siteLanguage,
    isPartOf: { "@id": schemaIds.website },
    about: { "@id": schemaIds.person },
    mainEntity: { "@id": schemaIds.person },
  };
}
