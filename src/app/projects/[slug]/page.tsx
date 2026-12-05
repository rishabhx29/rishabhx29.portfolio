import type { Metadata } from "next";
import { ThemeToggle } from "@/components/theme-toggle";
import { LastPlayed } from "@/components/LastPlayed";
import { CurrentTime } from "@/components/CurrentTime";
import { FooterBackground } from "@/components/FooterBackground";
import { projectsData, iconMap, techNames, TechItem, TechKey } from "@/data/projectsData";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ExternalLink, ArrowLeft } from "lucide-react";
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
    <div className="min-h-screen w-full bg-[#fbfaf9] dark:bg-[var(--page-bg)] relative overflow-x-hidden transition-colors duration-300">
      <JsonLd data={projectJsonLd} />

      {/* Cell 1: Dot Matrix Background */}
      <div className="absolute left-0 right-0 page-band top-0 h-[var(--banner-h)] -z-0 pointer-events-auto">
        <FooterBackground />
        <div className="absolute bottom-3 right-2 z-10 pointer-events-auto">
          <CurrentTime />
        </div>
      </div>

      {/* Cell 2: Header with Back Button + Title + Controls */}
      <div className="absolute left-0 right-0 page-band top-[var(--banner-h)] h-[var(--profile-h)] flex items-center px-4 z-50">
        <div className="flex w-full items-center justify-between">
          {/* Left: Back + Title */}
          <div className="flex items-center gap-5">
            <Link
              href="/"
              aria-label="Back to home"
              className="group flex items-center justify-center w-8 h-8 rounded-md bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/50 text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-all hover:bg-zinc-200 dark:hover:bg-zinc-800"
            >
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
            </Link>
            <div className="flex flex-col justify-center">
              {/* A <p>, not an <h1>: the article title below is the page's only H1. */}
              <p className="text-[20px] sm:text-[24px] font-bold text-zinc-800 dark:text-zinc-100 tracking-tight leading-none mb-0.5 [text-shadow:-1.5px_0_0_rgba(0,200,255,0.3),1.5px_0_0_rgba(255,80,0,0.3)] dark:[text-shadow:-1.5px_0_0_rgba(0,200,255,0.6),1.5px_0_0_rgba(255,80,0,0.6)]">
                {project.title}
              </p>
              <p className="text-[12px] text-zinc-500 dark:text-zinc-400 font-medium">
                Projects/{project.title}
              </p>
            </div>
          </div>

          {/* Right: Controls */}
          <div className="flex items-start justify-end gap-2 sm:gap-3 h-20 sm:h-24 py-1 max-md:hidden">
            <LastPlayed />
            <ThemeToggle className="dark:text-zinc-400 hover:dark:text-zinc-300" />
          </div>
        </div>
      </div>

      {/* Content Section */}
      <main id="main-content" className="ml-0 mr-0 page-column pt-[var(--content-offset)] pb-16 px-4 flex flex-col z-10 relative">

        <Breadcrumbs
          crumbs={[
            { name: "Projects", path: "/projects" },
            { name: project.title, path: `/projects/${project.slug}` },
          ]}
        />

        {/* Media (Video or Image) right at the top */}
        <div className="w-full aspect-video relative mt-8 rounded-lg overflow-hidden border border-black/10 dark:border-white/[0.15] shadow-sm bg-black z-20">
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
                sizes="(min-width: 768px) 40vw, 100vw"
                quality={75}
                className={`object-cover ${project.srcDark ? "dark:hidden" : ""}`}
              />
              {project.srcDark && (
                <Image
                  src={project.srcDark}
                  alt={`${project.title} — ${project.imageTitle} preview`}
                  fill
                  priority
                  sizes="(min-width: 768px) 40vw, 100vw"
                  quality={75}
                  className="hidden object-cover dark:block"
                />
              )}
            </>
          )}
        </div>

        {/* Top Dashed Divider (Blueprint system) */}
        <div className="relative mt-8">
        </div>

        {/* Action Links Grid */}
        <div className="grid grid-cols-2 items-center justify-between py-4 relative">
          {project.github ? (
            <a href={project.github} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 text-[13px] font-medium text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">
              <SiGithub aria-hidden="true" className="w-4 h-4" /> Github
            </a>
          ) : <div />}
          
          {project.live ? (
            <a href={project.live} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 text-[13px] font-medium text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">
              <ExternalLink aria-hidden="true" className="w-4 h-4" /> Website
            </a>
          ) : <div />}
        </div>

        {/* Bottom Dashed Divider */}
        <div className="relative mb-6">
        </div>

        {/* Title and Status */}
        <div className="flex items-center justify-between w-full mb-4">
          <h1 className="text-[24px] sm:text-[28px] font-bold text-zinc-900 dark:text-zinc-50 tracking-tight leading-none">
            {project.title}
          </h1>
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${project.status === "building" ? "bg-amber-400" : "bg-emerald-400"} opacity-75`}></span>
              <span className={`relative inline-flex rounded-full h-2 w-2 ${project.status === "building" ? "bg-amber-500" : "bg-emerald-500"}`}></span>
            </span>
            <span className={`text-[13px] font-medium ${project.status === "building" ? "text-amber-600 dark:text-amber-400" : "text-emerald-600 dark:text-emerald-400"}`}>
              {project.status === "building" ? "Building" : "Live"}
            </span>
          </div>
        </div>

        {/* Description */}
        <p className="text-[14px] sm:text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-300">
          {project.detailedDescription || project.description}
        </p>

        {/* Dashed Divider before Stack */}
        <div className="relative mt-8 mb-6">
        </div>

        {/* Tech Stack */}
        <div>
          <h2 className="text-[16px] font-bold text-zinc-900 dark:text-zinc-50 tracking-tight mb-4">Stack used</h2>
          <div className="flex flex-wrap gap-2">
            {project.tech.map((t: TechItem) => {
              const isKey = typeof t === "string";
              const label = isKey ? techNames[t as TechKey] : t.label;
              const Icon = isKey ? iconMap[t as TechKey] : null;

              return (
                <div key={label} className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-100 dark:bg-zinc-900 border border-black/10 dark:border-white/5 rounded-md text-[12px] font-medium text-zinc-700 dark:text-zinc-300">
                  {Icon && <Icon aria-hidden="true" className="w-3.5 h-3.5" />}
                  <span>{label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
