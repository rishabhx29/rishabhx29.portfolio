"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

import {
  type Project,
  iconMap,
  techNames,
  projectsData,
} from "@/data/projectsData";

export const ProjectCard = ({
  project,
  isPriority = false,
}: Readonly<{
  project: Project;
  isPriority?: boolean;
}>) => {
  const [hoveredTech, setHoveredTech] = useState<string | null>(null);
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

  return (
    <Link
      href={`/projects/${project.slug}`}
      aria-label={`View project details for ${project.title}`}
      className="group flex h-full cursor-pointer flex-col rounded-2xl border border-black/[0.09] bg-[var(--surface-bg)]/80 p-2 pb-3.5 transition-[transform,border-color,background-color,box-shadow] duration-300 hover:-translate-y-0.5 hover:border-black/[0.18] hover:bg-[var(--surface-bg)] hover:shadow-[0_6px_18px_rgba(28,22,16,0.06)] focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 dark:border-white/[0.09] dark:bg-[#151517] dark:hover:border-white/[0.18] dark:hover:bg-[#18181b]"
    >
      {/* Matted gallery thumbnail */}
      <motion.div
        className="relative flex aspect-[1.32] w-full flex-col overflow-hidden rounded-xl bg-[#e7e1d5] p-3.5 pb-0 sm:aspect-[1.45] sm:p-4 sm:pb-0 dark:bg-[#0e0e10]"
        initial="rest"
        whileHover="hover"
        animate="rest"
      >
        <div className="flex items-center justify-end z-20 min-h-[24px]">
          <div className="flex h-6 w-6 items-center justify-center rounded-full border border-black/[0.12] bg-[#fffefd]/92 text-zinc-700 shadow-sm backdrop-blur-sm transition-colors duration-200 group-hover:border-black/[0.24] group-hover:text-zinc-900 dark:border-white/[0.16] dark:bg-black/55 dark:text-zinc-200 dark:group-hover:border-white/[0.3] dark:group-hover:text-white">
            <svg viewBox="0 0 24 24" aria-hidden="true" className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M7 17L17 7M17 7H7M17 7V17" />
            </svg>
          </div>
        </div>

        {/* Ambient project background — always visible, with a gentle hover zoom. */}
        <motion.div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: project.backgroundImage
              ? `url('${project.backgroundImage}')`
              : undefined,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
          variants={{
            rest: { opacity: 1, scale: 1 },
            hover: { opacity: 1, scale: 1.05 },
          }}
          transition={{ duration: 0.3, ease: "easeOut" }}
        />

        {/* Crisp inner hairline frames both bright and dark covers cleanly. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 rounded-xl ring-1 ring-inset ring-black/[0.1] dark:ring-white/[0.1]"
        />

        <motion.div
          className="pointer-events-none absolute left-1/2 top-3 z-30 -translate-x-1/2"
          variants={{
            rest: { opacity: 0, y: -6 },
            hover: { opacity: 1, y: 0 },
          }}
          transition={{ duration: 0.2, ease: "easeOut" }}
        >
          <span className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#171512] px-3 py-1.5 text-[11px] font-medium tracking-[0.02em] text-[#fffefd] shadow-md dark:bg-[#f4f1ea] dark:text-[#141414]">
            Explore project
            <svg viewBox="0 0 24 24" aria-hidden="true" className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M7 17L17 7M17 7H7M17 7V17" />
            </svg>
          </span>
        </motion.div>

        {/* Floating screenshot sitting directly at the bottom of the matted frame */}
        <motion.div
          className="absolute bottom-0 left-1/2 z-20 w-[86%] rounded-t-[9px] border border-b-0 border-black/[0.12] bg-[var(--surface-bg)] p-0 shadow-[0_-8px_24px_rgba(28,22,16,0.12)] dark:border-white/[0.16] dark:bg-[#0a0a0a] dark:shadow-[0_-8px_30px_rgba(0,0,0,0.5)]"
          variants={{
            rest: { height: "79%", y: 0, x: "-50%" },
            hover: { height: "73%", y: 4, x: "-50%" },
          }}
          transition={{ type: "spring", stiffness: 260, damping: 22 }}
        >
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
        </motion.div>
      </motion.div>

      {/* Content Area inside the cotton card */}
      <div className="flex flex-1 flex-col px-1.5 pt-3.5">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center sm:gap-2">
          <h3 className="text-[15.5px] font-semibold leading-tight tracking-[-0.015em] text-zinc-900 dark:text-zinc-100">{project.title}</h3>

          <div className={`flex w-fit shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 ${status.badge}`}>
            <div className={`h-1.5 w-1.5 rounded-full ${status.color}`} />
            <span className="text-[10.5px] font-medium leading-none">{status.label}</span>
          </div>
        </div>

        <p className="mt-2 pr-1 text-[13px] leading-[1.55] text-zinc-600 dark:text-zinc-400">
          {project.description}
        </p>

        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <div className="flex w-full items-center justify-between gap-3 border-t border-black/[0.06] pt-3 dark:border-white/[0.07]">
          <div className="flex gap-2 flex-wrap">
            {project.tech.map((item) => {
              const key = typeof item === "string" ? item : item.label;
              const isIconItem = typeof item === "string";
              const tooltipText = isIconItem ? techNames[item] : item.tooltip || item.label;
              const uniqueId = `${project.title}-${key}`;

              return (
                <div
                  key={key}
                  className="relative"
                  onMouseEnter={() => setHoveredTech(uniqueId)}
                  onMouseLeave={() => setHoveredTech(null)}
                >
                  {isIconItem ? (
                    (() => {
                      const TechIcon = iconMap[item];
                      return <TechIcon className="w-4 h-4 md:w-3.5 md:h-3.5 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors" />;
                    })()
                  ) : (
                    <span className="rounded border border-black/[0.1] bg-[#f1ede4] px-1.5 py-0.5 text-[9.5px] font-medium leading-none text-zinc-700 dark:border-white/[0.14] dark:bg-white/[0.06] dark:text-zinc-300">
                      {item.label}
                    </span>
                  )}
                  <AnimatePresence>
                    {hoveredTech === uniqueId && (
                      <motion.div
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 5 }}
                        className="absolute -top-7 left-1/2 -translate-x-1/2 z-50 pointer-events-none"
                      >
                        <div className="bg-zinc-900 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-900 text-[10px] px-2 py-0.5 rounded shadow-xl whitespace-nowrap">
                          {tooltipText}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          <div
            className="flex shrink-0 items-center gap-1 rounded-sm text-[12px] font-medium text-zinc-700 transition-colors cursor-pointer group-hover:text-zinc-900 dark:text-zinc-400 dark:group-hover:text-zinc-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400"
            onClick={(e) => {
              if (project.live || project.github) {
                e.preventDefault();
                e.stopPropagation();
                window.open(project.live || project.github, "_blank", "noopener,noreferrer");
              }
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                if (project.live || project.github) {
                  window.open(project.live || project.github, "_blank", "noopener,noreferrer");
                }
              }
            }}
            role="button"
            tabIndex={0}
            title={project.live ? `Open ${project.title} live demo` : `Open ${project.title} source code`}
            aria-label={project.live ? `Open ${project.title} live demo` : `Open ${project.title} source code`}
          >
            View project
            <svg viewBox="0 0 24 24" className="w-3 h-3 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="7" y1="17" x2="17" y2="7"></line>
              <polyline points="7 7 17 7 17 17"></polyline>
            </svg>
          </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

export function ProjectsGrid() {
  const [activeVideo, setActiveVideo] = useState<string | null>(null);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveVideo(null);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return (
    <>
      <div className="flex flex-col relative z-10 w-full">
        {/* Row 1 */}
        <div className="grid grid-cols-1 gap-5 pb-5 md:grid-cols-2">
          {projectsData.slice(0, 2).map((project) => (
            <ProjectCard key={project.title} project={project} />
          ))}
        </div>

        {/* Row 2 */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {projectsData.slice(2, 4).map((project) => (
            <ProjectCard key={project.title} project={project} />
          ))}
        </div>
      </div>

      {/* MODAL */}
      <AnimatePresence>
        {activeVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveVideo(null)}
            className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-[100] cursor-pointer"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative bg-black rounded-xl overflow-hidden w-[90%] max-w-3xl shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                aria-label="Close project preview video"
                className="absolute top-3 right-3 p-2 bg-neutral-800/80 hover:bg-neutral-700 rounded-full cursor-pointer transition-colors z-50"
              >
                <X size={20} className="text-neutral-200" />
              </button>

              {activeVideo.includes("youtube") ? (
                <iframe
                  src={activeVideo}
                  title="Project demonstration video"
                  className="w-full aspect-video border-0"
                  allowFullScreen
                ></iframe>
              ) : (
                <video src={activeVideo} className="w-full h-auto" controls autoPlay>
                  <track kind="captions" label="No spoken dialogue" srcLang="en" />
                </video>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
