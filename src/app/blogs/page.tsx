import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Calendar, Clock } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { LastPlayed } from "@/components/LastPlayed";
import { CurrentTime } from "@/components/CurrentTime";
import { FooterBackground } from "@/components/FooterBackground";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { allBlogPosts } from "@/data/blogsData";
import { absoluteUrl, siteName } from "@/lib/site";
import { breadcrumbNode, collectionPageNode, graph, toIsoDate } from "@/lib/seo/schema";

const pageTitle = "Writing — Engineering, Open Source & AI Notes";
const pageDescription =
  "Long-form notes by Rishabh Tripathi (rishabhx29) on getting useful in open source, engineering fundamentals, and building with AI — written from real contributions and shipped products.";

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  keywords: [
    "Rishabh Tripathi blog",
    "open source guide",
    "GSOC journey",
    "JWT authentication tutorial",
    "developer writing",
    "rishabhx29 blog",
  ],
  alternates: {
    canonical: "/blogs",
  },
  openGraph: {
    title: `${pageTitle} | Rishabh Tripathi`,
    description: pageDescription,
    url: "/blogs",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: pageTitle,
    description: pageDescription,
  },
};

/** Posts that have a body on this site get an internal URL; the rest live off-site. */
function postHref(link: string, isExternal: boolean): string {
  return isExternal ? link : absoluteUrl(link);
}

export default function BlogsIndexPage() {
  const jsonLd = graph([
    collectionPageNode({
      name: "Writing by Rishabh Tripathi",
      description: pageDescription,
      path: "/blogs",
      listName: "Articles by Rishabh Tripathi",
      items: allBlogPosts.map((post) => ({
        name: post.title,
        url: postHref(post.link, post.isExternal),
        description: post.description,
      })),
    }),
    breadcrumbNode([{ name: "Writing", path: "/blogs" }]),
  ]);

  return (
    <div className="min-h-screen w-full bg-[#fbfaf9] dark:bg-[var(--page-bg)] relative overflow-x-hidden transition-colors duration-300">
      <JsonLd data={jsonLd} />

      {/* Cell 1: Dot Matrix Background */}
      <div className="absolute left-0 right-0 page-band top-0 h-[var(--banner-h)] -z-0 pointer-events-auto">
        <FooterBackground />
        <div className="absolute bottom-3 right-2 z-10 pointer-events-auto">
          <CurrentTime />
        </div>
      </div>

      {/* Cell 2: Header with Back Button + Title + Controls */}
      <div className="absolute left-0 right-0 page-band top-[var(--banner-h)] h-[var(--profile-h)] flex items-center px-4 z-50">
        <div className="flex w-full items-center justify-between">
          <div className="flex items-center gap-5">
            <Link
              href="/"
              aria-label="Back to home"
              className="group flex items-center justify-center w-8 h-8 rounded-md bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/50 text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-all hover:bg-zinc-200 dark:hover:bg-zinc-800"
            >
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
            </Link>
            <div className="flex flex-col justify-center">
              <h1 className="text-[20px] sm:text-[24px] font-bold text-zinc-800 dark:text-zinc-100 tracking-tight leading-none mb-0.5 [text-shadow:-1.5px_0_0_rgba(0,200,255,0.3),1.5px_0_0_rgba(255,80,0,0.3)] dark:[text-shadow:-1.5px_0_0_rgba(0,200,255,0.6),1.5px_0_0_rgba(255,80,0,0.6)]">
                Writing
              </h1>
              <p className="text-[12px] text-zinc-500 dark:text-zinc-400">
                Notes on engineering, open source &amp; AI
              </p>
            </div>
          </div>

          <div className="flex items-start justify-end gap-2 sm:gap-3 h-20 sm:h-24 py-1 max-md:hidden">
            <LastPlayed />
            <ThemeToggle className="dark:text-zinc-400 hover:dark:text-zinc-300" />
          </div>
        </div>
      </div>

      {/* Content Section */}
      <main
        id="main-content"
        className="ml-0 mr-0 page-column pt-[var(--content-offset)] pb-16 px-4 flex flex-col z-10 relative"
      >
        <Breadcrumbs crumbs={[{ name: "Writing", path: "/blogs" }]} />

        <p className="mt-4 max-w-[620px] text-[14px] leading-relaxed text-zinc-600 dark:text-zinc-300 sm:text-[15px]">
          {pageDescription}
        </p>

        <ol className="mt-8 flex flex-col border-t border-dashed border-black/10 dark:border-white/[0.12]">
          {allBlogPosts.map((post) => {
            const href = postHref(post.link, post.isExternal);
            const isExternal = post.isExternal;
            const published = toIsoDate(post.publishedAt ?? post.date);

            return (
              <li
                key={post.title}
                className="border-b border-dashed border-black/10 dark:border-white/[0.12]"
              >
                <article className="group relative py-6">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                    <span className="flex items-center gap-1.5">
                      <Calendar aria-hidden="true" className="h-3 w-3" />
                      <time dateTime={published}>{post.date}</time>
                    </span>
                    {post.readingTime && (
                      <span className="flex items-center gap-1.5">
                        <Clock aria-hidden="true" className="h-3 w-3" />
                        {post.readingTime}
                      </span>
                    )}
                    {isExternal && (
                      <span className="rounded-[3px] border border-black/15 px-1.5 py-[1px] dark:border-white/20">
                        Off-site
                      </span>
                    )}
                  </div>

                  <h2 className="mt-2 text-[17px] font-bold leading-snug tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-[19px]">
                    <Link
                      href={href}
                      {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="inline-flex items-start gap-1.5 hover:text-orange-600 dark:hover:text-orange-400 transition-colors"
                    >
                      {post.title}
                      {isExternal && (
                        <ArrowUpRight aria-hidden="true" className="mt-1 h-3.5 w-3.5 shrink-0 opacity-60" />
                      )}
                    </Link>
                  </h2>

                  {post.description && (
                    <p className="mt-2 max-w-[620px] text-[14px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                      {post.description}
                    </p>
                  )}

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {post.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-[4px] border border-black/20 bg-white/50 px-2 py-0.5 text-[11px] font-medium text-zinc-600 dark:border-white/[0.15] dark:bg-black/20 dark:text-zinc-400"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </article>
              </li>
            );
          })}
        </ol>

        <p className="mt-8 text-[12px] text-zinc-500 dark:text-zinc-400">
          Written by{" "}
          <Link href="/" className="font-medium text-zinc-700 hover:underline dark:text-zinc-300">
            {siteName}
          </Link>
          . More notes are published on{" "}
          <a
            href="https://medium.com/@rishabhx29"
            target="_blank"
            rel="noopener noreferrer me"
            className="font-medium text-zinc-700 hover:underline dark:text-zinc-300"
          >
            Medium
          </a>
          .
        </p>
      </main>
    </div>
  );
}
