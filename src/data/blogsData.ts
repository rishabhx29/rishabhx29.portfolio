export interface Blog {
  title: string;
  /** Human label shown in the UI, e.g. "Jul 2026". */
  date: string;
  /**
   * Exact ISO 8601 publication date used by structured data. `date` only has
   * month precision, which schema.org cannot express, so posts that need an
   * accurate `datePublished` set this.
   */
  publishedAt?: string;
  /** ISO 8601 date of the last substantive edit, when there was one. */
  updatedAt?: string;
  claps: number;
  tags: string[];
  link: string;
  isExternal: boolean;
  slug?: string;
  description?: string;
  readingTime?: string;
  content?: BlogBlock[];
}

export type BlogBlock =
  | {
      type: "heading";
      text: string;
    }
  | {
      type: "paragraph";
      text: string;
    }
  | {
      type: "quote";
      text: string;
    }
  | {
      type: "image";
      src: string;
      alt: string;
      caption: string;
      width: number;
      height: number;
    }
  | {
      type: "list";
      items: string[];
    }
  | {
      type: "links";
      items: {
        title: string;
        href: string;
        description: string;
      }[];
    };

const blogsData: Blog[] = [
  {
    title: "My GSOC Journey: The 2-Month Sprint from Doubt to Done",
    date: "Jun 2025",
    publishedAt: "2025-06-01",
    claps: 392,
    tags: ["GSOC", "Open Source"],
    // No local body for this post, so it must not advertise an internal URL —
    // /blogs/gsoc-journey would 404. Swap `link` for the exact Medium article
    // URL when you have it.
    link: "https://medium.com/@rishabhx29",
    isExternal: true,
  },
  {
    title: "JWT Authentication APIs with TypeScript, Node.js, and MongoDB.",
    date: "Feb 2025",
    claps: 104,
    tags: ["Authentication", "TypeScript", "MongoDB"],
    link: "https://medium.com/@rishabhx29",
    isExternal: true,
  }
];

export const blogPosts = blogsData.filter(
  (blog): blog is Blog & { slug: string; content: BlogBlock[] } =>
    typeof blog.slug === "string" && Array.isArray(blog.content),
);

/**
 * Every published post, newest first — including ones that live off-site.
 * The `/blogs` hub renders this so external posts stay discoverable and
 * internally linked instead of being orphaned behind the sitemap.
 */
export const allBlogPosts: Blog[] = [...blogsData].sort(
  (a, b) =>
    new Date(b.publishedAt ?? b.date).getTime() -
    new Date(a.publishedAt ?? a.date).getTime(),
);

export function getBlogPostBySlug(slug: string) {
  return blogPosts.find((blog) => blog.slug === slug);
}
