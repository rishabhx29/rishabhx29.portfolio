"use client";

import { SubpageHeader } from "@/components/SubpageHeader";
import { ProjectCard } from "@/components/ProjectsGrid";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { projectsData } from "@/data/projectsData";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

function rowGridClass(rowIndex: number, totalRows: number) {
  if (rowIndex === 0) return "pb-10 md:pb-6 gap-y-10 md:gap-y-0";
  if (rowIndex === totalRows - 1) return "pt-0 md:pt-6 gap-y-10 md:gap-y-0";
  return "pb-10 md:pb-6 pt-0 md:pt-6 gap-y-10 md:gap-y-0";
}

export default function AllProjectsPage() {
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
      <div className="min-h-screen w-full bg-[var(--page-bg)] dark:bg-[var(--page-bg)] relative overflow-x-hidden transition-colors duration-300">

        <SubpageHeader
          kicker="02"
          title="Featured Projects"
          subtitle="Selected Builds & Experiments"
        />

        {/* Content Section */}
        <main
          id="main-content"
          className="ml-0 mr-0 page-column pt-[var(--content-offset)] pb-16 px-4 flex flex-col z-10 relative"
        >
          <Breadcrumbs crumbs={[{ name: "Projects", path: "/projects" }]} />

          <div className="relative pt-6 pb-6">
            <div className="flex flex-col relative z-10 w-full">
              {Array.from({ length: Math.ceil(projectsData.length / 2) }).map((_, rowIndex) => {
                const rowProjects = projectsData.slice(rowIndex * 2, rowIndex * 2 + 2);
                return (
                  <div key={rowProjects[0].slug} className="flex flex-col relative w-full">
                    <div className={`grid grid-cols-1 md:grid-cols-2 gap-x-10 ${rowGridClass(rowIndex, Math.ceil(projectsData.length / 2))}`}>
                      {rowProjects.map((project) => (
                        <ProjectCard
                          key={project.title}
                          project={project}
                          isPriority={rowIndex === 0}
                          headingAs="h2"
                        />
                      ))}
                    </div>
                    {/* Horizontal Divider after each row except the last one */}
                    {rowIndex < Math.ceil(projectsData.length / 2) - 1 && (
                      <div className="relative w-full h-0 hidden md:block">
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
          
          {/* Bottom Separator */}
          <div className="relative mt-8">
          </div>
        </main>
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
                aria-label="Close project preview"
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
