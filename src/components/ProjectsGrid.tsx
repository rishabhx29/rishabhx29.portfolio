import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";

import {
  type Project,
  iconMap,
  techNames,
  projectsData,
} from "@/data/projectsData";

export function ProjectStars({
  starsText,
}: Readonly<{ starsText?: string }>) {
  if (!starsText) return null;

  return (
    <span className="inline-flex items-center gap-1 font-mono text-[10.5px] tabular-nums tracking-[0.02em] text-zinc-500 dark:text-zinc-400">
      <Star aria-hidden="true" className="h-3 w-3 fill-current" />
      {starsText}
      <span className="sr-only">GitHub stars</span>
    </span>
  );
}

export const ProjectCard = ({
  project,
  isPriority = false,
  headingAs = "h3",
}: Readonly<{
  project: Project;
  isPriority?: boolean;
  headingAs?: "h2" | "h3";
}>) => {
  const HeadingTag = headingAs;
  const imageSrc = project.src;

  const isNotStarted = project.status === "not-started" || project.title === "Inquiro";
  const isBuilding = project.status === "building" || project.title === "Blueprint" || project.title === "Scribble3D";
  const STATUS_STYLES = {
    "not-started": {
      color: "bg-zinc-500",
      badge: "border-[#d4cdc0] bg-[#f4f0e8] text-[#574f45] dark:border-white/[0.12] dark:bg-white/[0.06] dark:text-zinc-300",
      label: "Not Started",
    },
    building: {
      color: "bg-amber-500",
      badge: "border-amber-700/20 bg-amber-50 text-amber-800 dark:border-amber-400/25 dark:bg-amber-500/10 dark:text-amber-300",
      label: "Building",
    },
    live: {
      color: "bg-emerald-600 dark:bg-emerald-400",
      badge: "border-emerald-700/15 bg-emerald-500/[0.08] text-emerald-800 dark:border-emerald-400/20 dark:bg-emerald-500/10 dark:text-emerald-300",
      label: "Live",
    },
  } as const;
  const status = isNotStarted ? STATUS_STYLES["not-started"] : isBuilding ? STATUS_STYLES.building : STATUS_STYLES.live;

  const externalUrl = project.live || project.github;

  return (
    <article
      className="group flex h-full flex-col rounded-2xl border border-black/[0.09] bg-[var(--surface-bg)]/80 p-2 pb-3.5 transition-[transform,border-color,background-color,box-shadow] duration-300 hover:-translate-y-0.5 hover:border-black/[0.18] hover:bg-[var(--surface-bg)] hover:shadow-[0_6px_18px_rgba(28,22,16,0.06)] dark:border-white/[0.09] dark:bg-[#151517] dark:hover:border-white/[0.18] dark:hover:bg-[#18181b]"
    >
      <Link
        href={`/projects/${project.slug}`}
        className="flex flex-col rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500"
      >
      {/* Matted gallery thumbnail */}
      <div className="relative flex aspect-[1.32] w-full flex-col overflow-hidden rounded-xl bg-[#e7e1d5] p-3.5 pb-0 sm:aspect-[1.45] sm:p-4 sm:pb-0 dark:bg-[#0e0e10]">
        <div className="flex items-center justify-end z-20 min-h-[24px]">
          <div className="flex h-6 w-6 items-center justify-center rounded-full border border-black/[0.12] bg-[#fffefd]/92 text-zinc-700 shadow-sm backdrop-blur-sm transition-colors duration-200 group-hover:border-black/[0.24] group-hover:text-zinc-900 dark:border-white/[0.16] dark:bg-black/55 dark:text-zinc-200 dark:group-hover:border-white/[0.3] dark:group-hover:text-white">
            <svg viewBox="0 0 24 24" aria-hidden="true" className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M7 17L17 7M17 7H7M17 7V17" />
            </svg>
          </div>
        </div>

        {project.backgroundImage ? (
          <Image
            src={project.backgroundImage}
            alt=""
            aria-hidden="true"
            fill
            priority={isPriority}
            loading={isPriority ? "eager" : "lazy"}
            sizes="(min-width: 768px) 380px, calc(100vw - 2rem)"
            quality={60}
            className="pointer-events-none object-cover transition-transform duration-300 ease-out group-hover:scale-[1.05]"
          />
        ) : null}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 rounded-xl ring-1 ring-inset ring-black/[0.1] dark:ring-white/[0.1]"
        />

        <div className="pointer-events-none absolute left-1/2 top-3 z-30 -translate-x-1/2 -translate-y-1.5 opacity-0 transition-[opacity,transform] duration-200 ease-out group-hover:translate-y-0 group-hover:opacity-100">
          <span className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#171512] px-3 py-1.5 text-[11px] font-medium tracking-[0.02em] text-[#fffefd] shadow-md dark:bg-[#f4f1ea] dark:text-[#141414]">
            Explore project
            <svg viewBox="0 0 24 24" aria-hidden="true" className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M7 17L17 7M17 7H7M17 7V17" />
            </svg>
          </span>
        </div>

        <div className="absolute bottom-0 left-1/2 z-20 h-[79%] w-[86%] -translate-x-1/2 rounded-t-[9px] border border-b-0 border-black/[0.12] bg-[var(--surface-bg)] p-0 shadow-[0_-8px_24px_rgba(28,22,16,0.12)] transition-[height,transform] duration-300 ease-out group-hover:h-[73%] group-hover:translate-y-1 dark:border-white/[0.16] dark:bg-[#0a0a0a] dark:shadow-[0_-8px_30px_rgba(0,0,0,0.5)]">
          <div className="size-full overflow-hidden rounded-t-[9px]">
            <Image
              src={imageSrc}
              alt={`${project.title} — ${project.imageTitle} by Rishabh Tripathi`}
              width={600}
              height={400}
              priority={isPriority}
              sizes="(min-width: 768px) 17vw, calc(100vw - 2rem)"
              quality={70}
              className={`size-full object-cover object-left ${project.srcDark ? "dark:hidden" : ""}`}
            />
            {project.srcDark && (
              <Image
                src={project.srcDark}
                alt={`${project.title} — ${project.imageTitle} by Rishabh Tripathi`}
                width={600}
                height={400}
                priority={isPriority}
                sizes="(min-width: 768px) 17vw, calc(100vw - 2rem)"
                quality={70}
                className="hidden size-full object-cover object-left dark:block"
              />
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col px-1.5 pt-3.5">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center sm:gap-2">
          <HeadingTag className="text-[15.5px] font-semibold leading-tight tracking-[-0.015em] text-zinc-900 dark:text-zinc-100">{project.title}</HeadingTag>

          <div className="flex shrink-0 items-center gap-2">
            <ProjectStars starsText={project.starsText} />
            <div className={`flex w-fit items-center gap-1.5 rounded-full border px-2 py-0.5 ${status.badge}`}>
              <div className={`h-1.5 w-1.5 rounded-full ${status.color}`} />
              <span className="text-[10.5px] font-medium leading-none">{status.label}</span>
            </div>
          </div>
        </div>

        <p className="mt-2 pr-1 text-[13px] leading-[1.55] text-zinc-600 dark:text-zinc-400">
          {project.description}
        </p>
      </div>
      </Link>

      <div className="mt-auto flex items-center justify-between gap-3 px-1.5 pt-4">
        <div className="flex w-full items-center justify-between gap-3 border-t border-black/[0.06] pt-3 dark:border-white/[0.07]">
          <div className="flex gap-2 flex-wrap">
            {project.tech.map((item) => {
              const key = typeof item === "string" ? item : item.label;
              const isIconItem = typeof item === "string";
              const tooltipText = isIconItem ? techNames[item] : item.tooltip || item.label;

              return (
                <div key={key} className="group/tech relative">
                  {isIconItem ? (
                    (() => {
                      const TechIcon = iconMap[item];
                      return (
                        <span role="img" aria-label={tooltipText} className="inline-flex">
                          <TechIcon aria-hidden="true" className="w-4 h-4 md:w-3.5 md:h-3.5 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors" />
                        </span>
                      );
                    })()
                  ) : (
                    <span className="rounded border border-black/[0.1] bg-[#f1ede4] px-1.5 py-0.5 text-[9.5px] font-medium leading-none text-zinc-700 dark:border-white/[0.14] dark:bg-white/[0.06] dark:text-zinc-300">
                      {item.label}
                    </span>
                  )}
                  <div className="pointer-events-none absolute -top-7 left-1/2 z-50 -translate-x-1/2 translate-y-1 opacity-0 transition-[opacity,transform] duration-150 group-hover/tech:translate-y-0 group-hover/tech:opacity-100 group-focus-within/tech:translate-y-0 group-focus-within/tech:opacity-100">
                    <div className="whitespace-nowrap rounded bg-zinc-900 px-2 py-0.5 text-[10px] text-zinc-100 shadow-xl dark:bg-zinc-100 dark:text-zinc-900">
                      {tooltipText}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {externalUrl ? (
            <a
              href={externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              title={project.live ? `Open ${project.title} live demo` : `Open ${project.title} source code`}
              aria-label={`View project — ${project.title} ${project.live ? "live demo" : "source code"} (opens in a new tab)`}
              className="flex shrink-0 items-center gap-1 rounded-sm text-[12px] font-medium text-zinc-700 transition-colors hover:text-zinc-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              View project
              <svg viewBox="0 0 24 24" className="w-3 h-3 transition-transform duration-200 hover:-translate-y-0.5 hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <line x1="7" y1="17" x2="17" y2="7"></line>
                <polyline points="7 7 17 7 17 17"></polyline>
              </svg>
            </a>
          ) : (
            <Link
              href={`/projects/${project.slug}`}
              className="flex shrink-0 items-center gap-1 rounded-sm text-[12px] font-medium text-zinc-700 transition-colors hover:text-zinc-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              View project
              <svg viewBox="0 0 24 24" className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <line x1="7" y1="17" x2="17" y2="7"></line>
                <polyline points="7 7 17 7 17 17"></polyline>
              </svg>
            </Link>
          )}
        </div>
      </div>
    </article>
  );
};

export function ProjectsGrid() {
  return (
    <div className="flex flex-col relative z-10 w-full">
      <div className="grid grid-cols-1 gap-5 pb-5 md:grid-cols-2">
        {projectsData.slice(0, 2).map((project) => (
          <ProjectCard key={project.title} project={project} />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {projectsData.slice(2, 4).map((project) => (
          <ProjectCard key={project.title} project={project} />
        ))}
      </div>
    </div>
  );
}
