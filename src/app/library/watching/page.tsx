import type { Metadata } from "next";
import { ShelfPage } from "@/components/library/ShelfPage";

export const metadata: Metadata = {
  title: "Watching — Library",
  description:
    "What Rishabh is watching now, what he has finished, and what is next in the queue.",
  alternates: {
    canonical: "/library/watching",
  },
};

export default function WatchingShelfPage() {
  return <ShelfPage kind="watching" />;
}
