import type { Metadata } from "next";
import { LibraryHub } from "@/components/library/LibraryHub";

export const metadata: Metadata = {
  title: "Reading — Library",
  description:
    "What Rishabh is reading right now and what is next on the shelf.",
  alternates: {
    canonical: "/library",
  },
};

export default function LibraryRoute() {
  return <LibraryHub />;
}
