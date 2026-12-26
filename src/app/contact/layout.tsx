import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbNode, graph, webPageNode } from "@/lib/seo/schema";

const pageDescription =
  "Get in touch with Rishabh Tripathi (rishabhx29) about software engineering opportunities, product collaborations, and open-source development.";

export const metadata: Metadata = {
  title: "Contact",
  description: pageDescription,
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact | Rishabh Tripathi Portfolio",
    description: pageDescription,
    url: "/contact",
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact | Rishabh Tripathi Portfolio",
    description: pageDescription,
  },
};

const jsonLd = graph([
  webPageNode({
    name: "Contact — Rishabh Tripathi",
    description: pageDescription,
    path: "/contact",
  }),
  breadcrumbNode([{ name: "Contact", path: "/contact" }]),
]);

export default function ContactLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <JsonLd data={jsonLd} />
      {children}
    </>
  );
}
