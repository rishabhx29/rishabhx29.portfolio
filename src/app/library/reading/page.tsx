import type { Metadata } from "next";
import { ShelfPage } from "@/components/library/ShelfPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbNode, graph, webPageNode } from "@/lib/seo/schema";

const pageDescription =
  "What Rishabh Tripathi is reading now, what he has finished, and what is next on the shelf.";

export const metadata: Metadata = {
  title: "Reading — Library",
  description: pageDescription,
  alternates: {
    canonical: "/library/reading",
  },
  openGraph: {
    title: "Reading — Library | Rishabh Tripathi Portfolio",
    description: pageDescription,
    url: "/library/reading",
  },
  twitter: {
    card: "summary_large_image",
    title: "Reading — Library | Rishabh Tripathi Portfolio",
    description: pageDescription,
  },
};

const jsonLd = graph([
  webPageNode({
    name: "Reading List — Rishabh Tripathi",
    description: pageDescription,
    path: "/library/reading",
  }),
  breadcrumbNode([
    { name: "Library", path: "/library" },
    { name: "Reading", path: "/library/reading" },
  ]),
]);

export default function ReadingShelfPage() {
  return (
    <>
      <JsonLd data={jsonLd} />
      <ShelfPage kind="reading" />
    </>
  );
}
