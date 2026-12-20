import React from "react";
import { Metadata } from "next";
import { PlaygroundLab } from "@/components/playground/PlaygroundLab";

export const metadata: Metadata = {
  title: "Playground",
  description:
    "A few small interactive toys built by Rishabh Tripathi — a beat machine, boids swarm, slingshot game, reading shelf, and whiteboard.",
  alternates: {
    canonical: "/playground",
  },
  openGraph: {
    title: "Playground | Rishabh Tripathi Portfolio",
    description:
      "A beat machine, boids swarm, slingshot game, reading shelf, and whiteboard by Rishabh Tripathi.",
    url: "/playground",
  },
};

export default function PlaygroundPage() {
  return (
    <main
      id="main-content"
      className="min-h-screen w-full overflow-x-hidden bg-[var(--page-bg)] dark:bg-[var(--page-bg)]"
    >
      <PlaygroundLab />
    </main>
  );
}
