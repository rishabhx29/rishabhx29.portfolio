import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbNode, graph, webPageNode } from "@/lib/seo/schema";

const pageDescription =
  "Engineering experience of Rishabh Tripathi (rishabhx29), B.Tech CSE (AI & Robotics) student at VIT Chennai — Software Developer Intern at Ecera System, SSoC Project Admin, and GSSoC Contributor.";

export const metadata: Metadata = {
  title: "Experience",
  description: pageDescription,
  alternates: { canonical: "/experience" },
  openGraph: {
    title: "Experience | Rishabh Tripathi Portfolio",
    description:
      "Engineering experience, roles, and open-source leadership by Rishabh Tripathi, full-stack developer and VIT Chennai CSE student.",
    url: "/experience",
  },
  twitter: {
    card: "summary_large_image",
    title: "Experience | Rishabh Tripathi Portfolio",
    description: pageDescription,
  },
};

const jsonLd = graph([
  webPageNode({
    name: "Experience — Rishabh Tripathi",
    description: pageDescription,
    path: "/experience",
  }),
  breadcrumbNode([{ name: "Experience", path: "/experience" }]),
]);

export default function ExperienceLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <JsonLd data={jsonLd} />
      {children}
    </>
  );
}
