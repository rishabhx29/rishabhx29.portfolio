import type { Metadata } from "next";
import { ShelfPage } from "@/components/library/ShelfPage";

export const metadata: Metadata = {
  title: "Reading — Library",
  description:
    "What Rishabh is reading now, what he has finished, and what is next on the shelf.",
  alternates: {
    canonical: "/library/reading",
  },
};

export default function ReadingShelfPage() {
  return <ShelfPage kind="reading" />;
}
