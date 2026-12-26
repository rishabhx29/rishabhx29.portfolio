import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { TopControls } from "@/components/TopControls";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { getLibraryItem, libraryItems } from "@/data/libraryData";
import { breadcrumbNode, graph, webPageNode } from "@/lib/seo/schema";
import { absoluteUrl, schemaIds } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return libraryItems.map((item) => ({
    kind: item.kind,
    slug: item.slug,
  }));
}

export async function generateMetadata({
  params,
}: Readonly<{
  params: Promise<{ kind: string; slug: string }>;
}>): Promise<Metadata> {
  const { kind, slug } = await params;
  const item = getLibraryItem(kind, slug);

  if (!item) {
    return { title: "Shelf item not found" };
  }

  const description = `${item.note} — on Rishabh Tripathi's ${item.kind} shelf (${item.subtitle}).`;
  const url = `/library/${item.kind}/${item.slug}`;

  return {
    title: `${item.title} — Library`,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: `${item.title} — Library | Rishabh Tripathi Portfolio`,
      description,
      url,
      type: "website",
      ...(item.image ? { images: [{ url: item.image, alt: `${item.title} cover` }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: `${item.title} — Library`,
      description,
      ...(item.image ? { images: [item.image] } : {}),
    },
  };
}

export default async function LibraryDetailPage({
  params,
}: Readonly<{
  params: Promise<{ kind: string; slug: string }>;
}>) {
  const { kind, slug } = await params;
  const item = getLibraryItem(kind, slug);

  if (!item) {
    notFound();
  }

  const pageUrl = absoluteUrl(`/library/${item.kind}/${item.slug}`);
  const jsonLd = graph([
    webPageNode({
      name: `${item.title} — Library`,
      description: `${item.note} — on Rishabh Tripathi's ${item.kind} shelf (${item.subtitle}).`,
      path: `/library/${item.kind}/${item.slug}`,
    }),
    {
      "@type": "Book",
      "@id": `${pageUrl}#book`,
      name: item.title,
      author: { "@type": "Person", name: item.subtitle },
      description: item.note,
      url: pageUrl,
      ...(item.image ? { image: absoluteUrl(item.image) } : {}),
      isPartOf: { "@id": schemaIds.website },
    },
    breadcrumbNode([
      { name: "Library", path: "/library" },
      { name: item.kind === "reading" ? "Reading" : item.kind, path: `/library/${item.kind}` },
      { name: item.title, path: `/library/${item.kind}/${item.slug}` },
    ]),
  ]);

  return (
    <main
      id="main-content"
      className="page-column min-h-screen px-4 pb-20 pt-8"
    >
      <JsonLd data={jsonLd} />
      <div className="flex items-center justify-between gap-3">
        <Link
          href={`/library/${item.kind}`}
          className="group inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.12em] text-zinc-500 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          <ArrowLeft
            className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5"
            aria-hidden="true"
          />
          {item.kind.toUpperCase()}
        </Link>
        <TopControls />
      </div>

      <div className="mt-6">
        <Breadcrumbs
          crumbs={[
            { name: "Library", path: "/library" },
            { name: item.kind === "reading" ? "Reading" : item.kind, path: `/library/${item.kind}` },
            { name: item.title, path: `/library/${item.kind}/${item.slug}` },
          ]}
        />
      </div>

      <div className="mt-8 grid gap-8 md:grid-cols-[260px_1fr] md:gap-12">
        <div
          className="relative aspect-[3/4] w-full max-w-[280px] overflow-hidden rounded-[18px] border border-white/[0.08] bg-zinc-900 shadow-[0_18px_50px_rgba(0,0,0,0.28)]"
          style={{ backgroundImage: item.cover }}
        >
          {item.image ? (
            <Image
              src={item.image}
              alt={`${item.title} cover`}
              fill
              priority
              sizes="280px"
              className="object-cover"
            />
          ) : (
            <>
              <div
                aria-hidden="true"
                className="absolute inset-0 opacity-25 [background-image:radial-gradient(circle,rgba(255,255,255,.28)_1px,transparent_1px)] [background-size:12px_12px]"
              />
              <div className="absolute inset-x-4 bottom-4">
                <p className="text-[24px] font-semibold leading-[1.05] tracking-tight text-white">
                  {item.title}
                </p>
                <p className="mt-2 font-mono text-[9px] tracking-[0.1em] text-white/55">
                  {item.subtitle.toUpperCase()}
                </p>
              </div>
            </>
          )}
          {!item.image ? (
            <>
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/45 to-transparent"
              />
              <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-2">
                <span className="rounded-full bg-black/45 px-1.5 py-0.5 font-mono text-[9px] tracking-[0.16em] text-white/75 backdrop-blur-sm">
                  {item.kind.toUpperCase()} / {item.status.toUpperCase()}
                </span>
                <span
                  className="mt-1 h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: item.accent }}
                />
              </div>
            </>
          ) : null}
        </div>

        <div className="max-w-[560px]">
          <p className="font-mono text-[10px] tracking-[0.2em] text-zinc-400 dark:text-zinc-500">
            {item.kind} / {item.meta.toLowerCase()}
          </p>
          <h1 className="mt-3 font-serif text-[34px] font-normal leading-[1.1] tracking-[-0.02em] text-zinc-950 dark:text-zinc-50 sm:text-[44px]">
            {item.title}
          </h1>
          <p className="mt-4 text-[14px] leading-relaxed text-zinc-600 dark:text-zinc-400">
            {item.note}
          </p>

          <div className="mt-8 grid gap-3 border-t border-black/[0.08] pt-5 dark:border-white/[0.1] sm:grid-cols-2">
            <div>
              <p className="font-mono text-[9px] tracking-[0.14em] text-zinc-400 dark:text-zinc-500">
                SHELF
              </p>
              <p className="mt-1 text-[13px] capitalize text-zinc-800 dark:text-zinc-200">
                {item.kind}
              </p>
            </div>
            <div>
              <p className="font-mono text-[9px] tracking-[0.14em] text-zinc-400 dark:text-zinc-500">
                STATUS
              </p>
              <p className="mt-1 text-[13px] text-zinc-800 dark:text-zinc-200">
                {item.status}
              </p>
            </div>
          </div>

          <Link
            href={`/library/${item.kind}`}
            className="mt-8 inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.12em] text-zinc-500 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            BACK TO THE SHELF
            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </main>
  );
}
