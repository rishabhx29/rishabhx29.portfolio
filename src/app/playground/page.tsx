import React from "react";
import { Metadata } from "next";
import { PlaygroundLab } from "@/components/playground/PlaygroundLab";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbNode, graph, webPageNode } from "@/lib/seo/schema";

const pageDescription =
  "A few small interactive toys built by Rishabh Tripathi — a beat machine, boids swarm, slingshot game, reading shelf, and whiteboard.";

export const metadata: Metadata = {
  title: "Playground",
  description: pageDescription,
  alternates: {
    canonical: "/playground",
  },
  openGraph: {
    title: "Playground | Rishabh Tripathi Portfolio",
    description: pageDescription,
    url: "/playground",
  },
  twitter: {
    card: "summary_large_image",
    title: "Playground | Rishabh Tripathi Portfolio",
    description: pageDescription,
  },
};

const jsonLd = graph([
  webPageNode({
    name: "Playground — Rishabh Tripathi",
    description: pageDescription,
    path: "/playground",
  }),
  breadcrumbNode([{ name: "Playground", path: "/playground" }]),
]);

export default function PlaygroundPage() {
  return (
    <main
      id="main-content"
      className="min-h-screen w-full overflow-x-hidden bg-[var(--page-bg)] dark:bg-[var(--page-bg)]"
    >
      <JsonLd data={jsonLd} />
      <PlaygroundLab />
    </main>
  );
}
