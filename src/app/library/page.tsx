import type { Metadata } from "next";
import { LibraryHub } from "@/components/library/LibraryHub";

export const metadata: Metadata = {
  title: "Library — Reading & Watching",
  description:
    "What Rishabh is reading, what he is watching, and the shelf that keeps growing.",
  alternates: {
    canonical: "/library",
  },
};

export default function LibraryRoute() {
  return <LibraryHub />;
}
