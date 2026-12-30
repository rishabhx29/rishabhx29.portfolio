import type { Metadata } from "next";
import { SubpageHeader } from "@/components/SubpageHeader";
import { DottedDivider } from "@/components/DottedDivider";
import { SectionHeading } from "@/components/SectionHeading";
import SoftPillButton from "@/components/pixel-perfect/soft-pill-button";
import { ProjectStars } from "@/components/ProjectsGrid";
import { projectsData, iconMap, techNames, TechItem, TechKey } from "@/data/projectsData";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { SiGithub } from "react-icons/si";
import { siteUrl } from "@/lib/site";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { breadcrumbNode, graph, softwareApplicationNode } from "@/lib/seo/schema";

export async function generateStaticParams() {
  return projectsData.map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = projectsData.find((item) => item.slug === slug);

  if (!project) {
    return { title: "Project not found" };
  }

  const url = new URL(`/projects/${project.slug}`, siteUrl).href;

  const desc = project.detailedDescription || project.description;

  return {
    title: project.title,
    description: desc,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      title: `${project.title} | Rishabh Tripathi Portfolio`,
      description: desc,
      url,
      type: "website",
      images: [
        {
          url: project.src,
          alt: `${project.title} project preview`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.title} | Rishabh Tripathi Portfolio`,
      description: desc,
      images: [project.src],
    },
  };
}

export default async function ProjectPage({ params }: Readonly<{ params: Promise<{ slug: string }> }>) {
  const { slug } = await params;
  const project = projectsData.find((p) => p.slug === slug);

  if (!project) {
    notFound();
  }

  const desc = project.detailedDescription || project.description;
  const isBuilding = project.status === "building";

  // `url` is the on-site write-up, not the live app: Google matches the node to
  // the page it was found on. The app and repo get their own properties.
  const projectJsonLd = graph([
    softwareApplicationNode({
      title: project.title,
      description: desc,
      slug: project.slug,
      imageUrl: new URL(project.src, siteUrl).href,
      liveUrl: project.live || undefined,
      repoUrl: project.github || undefined,
    }),
    breadcrumbNode([
      { name: "Projects", path: "/projects" },
      { name: project.title, path: `/projects/${project.slug}` },
    ]),
  ]);

  return (
    <div className="min-h-screen w-full bg-[var(--page-bg)] dark:bg-[var(--page-bg)] relative overflow-x-hidden transition-colors duration-300">
      <JsonLd data={projectJsonLd} />

      {/* The band names the section, as on the writing detail pages; the
          project's own title is the h1 in the body below. */}
      <SubpageHeader
        kicker="02"
        title="Featured Projects"
        subtitle={`Projects/${project.slug}`}
        backHref="/projects"
        backLabel="Back to all projects"
        titleAs="p"
      />

      {/* Content Section */}
      <main id="main-content" className="ml-0 mr-0 page-column pt-[var(--content-offset)] pb-16 px-4 flex flex-col z-10 relative">

        <Breadcrumbs
          crumbs={[
            { name: "Projects", path: "/projects" },
            { name: project.title, path: `/projects/${project.slug}` },
          ]}
        />

        {/* Media (Video or Image) in the same matted frame the project
            cards use on the home page. */}
        <div className="relative z-20 mt-5 rounded-2xl border border-black/[0.09] bg-[var(--surface-bg)]/80 p-2 dark:border-white/[0.09] dark:bg-[#151517]">
          <div className={`relative aspect-video w-full overflow-hidden rounded-xl ${project.video ? "bg-black" : "bg-[#e7e1d5] dark:bg-[#0e0e10]"}`}>
            {project.video ? (
              project.video.includes('youtube') ? (
                <iframe
                  src={project.video}
                  title={`${project.title} — demonstration video`}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              ) : (
                <video
                  src={project.video}
                  className="w-full h-full object-cover"
                  controls
                  autoPlay
                  muted
                  loop
                  playsInline
                >
                  <track kind="captions" label="No spoken dialogue" srcLang="en" />
                </video>
              )
            ) : (
              <>
                <Image
                  src={project.src}
                  alt={`${project.title} — ${project.imageTitle} preview`}
                  fill
                  priority
                  sizes="(min-width: 832px) 750px, calc(100vw - 50px)"
                  quality={75}
                  className={`object-cover ${project.srcDark ? "dark:hidden" : ""}`}
                />
                {project.srcDark && (
                  <Image
                    src={project.srcDark}
                    alt={`${project.title} — ${project.imageTitle} preview`}
                    fill
                    priority
                    sizes="(min-width: 832px) 750px, calc(100vw - 50px)"
                    quality={75}
                    className="hidden object-cover dark:block"
                  />
                )}
              </>
            )}
          </div>
        </div>

        <DottedDivider />

        {/* Title, status and write-up follow the home hero: serif title,
            status pill, then the description set like the hero copy. */}
        <section className="w-full">
          <h1 className="font-serif text-[30px] leading-none tracking-[-0.02em] text-zinc-900 dark:text-zinc-100 md:text-[38px]">
            {project.title}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-black/[0.09] bg-[var(--surface-bg)]/90 px-2.5 py-1 text-[11px] text-zinc-600 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-zinc-400">
              <span className="relative flex h-1.5 w-1.5">
                <span className={`absolute inline-flex h-full w-full animate-ping rounded-full motion-reduce:animate-none ${isBuilding ? "bg-amber-500/60" : "bg-emerald-500/60"}`} />
                <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${isBuilding ? "bg-amber-500" : "bg-emerald-500"}`} />
              </span>
              <span className="font-medium text-zinc-900 dark:text-zinc-100">
                {isBuilding ? "building" : "live"}
              </span>
            </span>
            <span className="font-mono text-[10.5px] tracking-[0.02em] text-zinc-500 dark:text-zinc-500">
              {project.imageTitle}
            </span>
            <ProjectStars starsText={project.starsText} />
          </div>
          <p className="mt-4 max-w-[66ch] text-[16px] leading-[1.7] text-zinc-600 dark:text-zinc-400 sm:text-[17px]">
            {desc}
          </p>
        </section>

        {/* Links wear the same pills as the home hero. */}
        {(project.github || project.live) && (
          <div className="mt-6 flex flex-wrap items-center gap-2">
            {project.github && (
              <SoftPillButton
                as="a"
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title} source code on GitHub`}
                variant="secondary"
                className="px-3.5 py-1.5 !text-[12.5px]"
              >
                <span className="flex items-center gap-1.5">
                  <SiGithub aria-hidden="true" className="h-3.5 w-3.5" />
                  Source
                </span>
              </SoftPillButton>
            )}
            {project.live && (
              <SoftPillButton
                as="a"
                href={project.live}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title} live site`}
                variant="primary"
                className="px-4 py-1.5 !text-[12.5px]"
              >
                <span className="flex items-center gap-1.5">
                  <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
                  Live site
                </span>
              </SoftPillButton>
            )}
          </div>
        )}

        <DottedDivider />

        <section className="mt-4 flex flex-col">
          <SectionHeading num="01" title="Stack" />
          <ul aria-label="Stack used" className="flex flex-wrap gap-2 pb-2">
            {project.tech.map((t: TechItem) => {
              const isKey = typeof t === "string";
              const label = isKey ? techNames[t as TechKey] : t.label;
              const Icon = isKey ? iconMap[t as TechKey] : null;

              return (
                <li
                  key={label}
                  className={`inline-flex items-center gap-1.5 rounded-full border border-black/[0.09] bg-[var(--surface-bg)]/85 py-1.5 text-[12.5px] font-medium text-zinc-700 dark:border-white/[0.09] dark:bg-[#151517] dark:text-zinc-300 ${Icon ? "pl-2.5 pr-3" : "px-3"}`}
                >
                  {Icon && <Icon aria-hidden="true" className="h-3.5 w-3.5" />}
                  <span>{label}</span>
                </li>
              );
            })}
          </ul>
        </section>
      </main>
    </div>
  );
}
