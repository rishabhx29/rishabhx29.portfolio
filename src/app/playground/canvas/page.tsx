import { Metadata } from "next";
import { PlaygroundCanvas } from "@/components/playground/PlaygroundCanvas";

export const metadata: Metadata = {
  title: "Field Notebook — Playground",
  description:
    "An interactive, infinite-canvas field notebook of architecture notes, experiments, and side quests.",
  alternates: {
    canonical: "/playground/canvas",
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function PlaygroundCanvasPage() {
  return (
    <main id="main-content" className="w-full overflow-hidden">
      <h1 className="sr-only">Architecture Field Notebook</h1>
      <PlaygroundCanvas />
    </main>
  );
}
