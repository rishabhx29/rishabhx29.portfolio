import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { projectsData } from "@/data/projectsData";
import { breadcrumbNode, collectionPageNode, graph } from "@/lib/seo/schema";
import { absoluteUrl } from "@/lib/site";

const pageDescription =
  "Featured software engineering projects by Rishabh Tripathi (rishabhx29), including SerumUI (Blood component library), Tessera (offline file search), VeloKey (typing performance platform), Traceon (codebase analysis), Todoke, and Mitra (offline voice assistant).";

export const metadata: Metadata = {
  title: "Projects",
  description: pageDescription,
  alternates: { canonical: "/projects" },
  openGraph: {
    title: "Projects | Rishabh Tripathi Portfolio",
    description: pageDescription,
    url: "/projects",
  },
  twitter: {
    card: "summary_large_image",
    title: "Projects | Rishabh Tripathi Portfolio",
    description: pageDescription,
  },
};

const jsonLd = graph([
  collectionPageNode({
    name: "Projects | Rishabh Tripathi Portfolio",
    description: pageDescription,
    path: "/projects",
    listName: "Featured software engineering projects",
    items: projectsData.map((project) => ({
      name: project.title,
      url: absoluteUrl(`/projects/${project.slug}`),
      description: project.detailedDescription || project.description,
    })),
  }),
  breadcrumbNode([{ name: "Projects", path: "/projects" }]),
]);

export default function ProjectsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <JsonLd data={jsonLd} />
      {children}
    </>
  );
}
