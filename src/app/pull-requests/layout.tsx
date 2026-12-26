import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbNode, graph, webPageNode } from "@/lib/seo/schema";

const pageDescription =
  "Pull requests and open-source contributions by Rishabh Tripathi (rishabhx29) across Mantine, T3 Code, Celery, and fiedri.";

export const metadata: Metadata = {
  title: "Open Source Contributions",
  description: pageDescription,
  alternates: { canonical: "/pull-requests" },
  openGraph: {
    title: "Open Source Contributions | Rishabh Tripathi Portfolio",
    description: pageDescription,
    url: "/pull-requests",
  },
  twitter: {
    card: "summary_large_image",
    title: "Open Source Contributions | Rishabh Tripathi Portfolio",
    description: pageDescription,
  },
};

const jsonLd = graph([
  webPageNode({
    name: "Open Source Contributions — Rishabh Tripathi",
    description: pageDescription,
    path: "/pull-requests",
  }),
  breadcrumbNode([{ name: "Open Source Contributions", path: "/pull-requests" }]),
]);

export default function PullRequestsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <JsonLd data={jsonLd} />
      {children}
    </>
  );
}
