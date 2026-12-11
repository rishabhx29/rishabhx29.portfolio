import React from "react";
import { Metadata } from "next";
import { PlaygroundBento } from "@/components/playground/PlaygroundBento";

export const metadata: Metadata = {
  title: "Playground — Off the Clock",
  description:
    "An interactive desk of experiments, field notes, side quests, and small detours by Rishabh Tripathi.",
  alternates: {
    canonical: "/playground",
  },
  openGraph: {
    title: "Playground — Off the Clock | Rishabh Tripathi Portfolio",
    description:
      "Experiments, field notes, side quests, and small detours by Rishabh Tripathi.",
    url: "/playground",
  },
};

export default function PlaygroundPage() {
  return (
    <main
      id="main-content"
      className="min-h-screen w-full overflow-x-hidden bg-[var(--page-bg)] dark:bg-[var(--page-bg)]"
    >
      <PlaygroundBento />
    </main>
  );
}
