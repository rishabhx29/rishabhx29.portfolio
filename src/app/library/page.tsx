import type { Metadata } from "next";
import { LibraryHub } from "@/components/library/LibraryHub";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbNode, graph, webPageNode } from "@/lib/seo/schema";

const pageDescription =
  "What Rishabh Tripathi is reading right now, finished books, and what is queued next on the shelf.";

export const metadata: Metadata = {
  title: "Library",
  description: pageDescription,
  alternates: {
    canonical: "/library",
  },
  openGraph: {
    title: "Library | Rishabh Tripathi Portfolio",
    description: pageDescription,
    url: "/library",
  },
  twitter: {
    card: "summary_large_image",
    title: "Library | Rishabh Tripathi Portfolio",
    description: pageDescription,
  },
};

const jsonLd = graph([
  webPageNode({ name: "Library — Rishabh Tripathi", description: pageDescription, path: "/library" }),
  breadcrumbNode([{ name: "Library", path: "/library" }]),
]);

export default function LibraryRoute() {
  return (
    <>
      <JsonLd data={jsonLd} />
      <LibraryHub />
    </>
  );
}
