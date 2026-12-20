"use client";

import React, { useState } from "react";
import { DescriptionPointList } from "./rich-description";
import Image from "next/image";

import { experiences } from "@/data/experienceData";

export function ExperienceList() {
  const [openItem, setOpenItem] = useState<string | null>(null);

  return (
    <div className="border-y border-black/[0.08] divide-y divide-black/[0.08] dark:border-white/[0.08] dark:divide-white/[0.07]">
      {experiences.map((item) => {
        const isOpen = openItem === item.title;

        return (
          <div key={item.title} className="group relative">
            <div
              className="flex flex-col items-start gap-2.5 px-3 -mx-3 py-4 hover:bg-[var(--surface-bg)]/80 dark:hover:bg-white/[0.03] transition-colors cursor-pointer relative z-20 rounded-xl sm:flex-row sm:items-center sm:justify-between sm:gap-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400"
              onClick={() => setOpenItem(isOpen ? null : item.title)}
              role="button"
              tabIndex={0}
              aria-expanded={isOpen}
              aria-label={`Toggle details for ${item.role} at ${item.title}`}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setOpenItem(isOpen ? null : item.title);
                }
              }}
            >
              <div className="flex items-start gap-3 sm:gap-3.5 flex-1 min-w-0">
                <div className="size-10 shrink-0 rounded-[10px] border border-black/[0.09] bg-[var(--surface-bg)] p-[2px] dark:border-white/[0.1] dark:bg-[#1c1c1e]">
                  <div className="w-full h-full rounded-[7px] border border-black/[0.05] dark:border-white/[0.06] bg-[#faf8f3] dark:bg-[#222224] flex items-center justify-center overflow-hidden relative">
                    {item.srcDark ? (
                      <>
                        <Image
                          src={item.src}
                          alt={item.title}
                          width={40}
                          height={40}
                          sizes="40px"
                          quality={60}
                          style={item.imageZoom ? { transform: `scale(${item.imageZoom})` } : undefined}
                          className={`${item.imageFit === "contain" ? "object-contain" : "object-cover"} w-full h-full p-0.5 dark:hidden`}
                        />
                        <Image
                          src={item.srcDark}
                          alt={item.title}
                          width={40}
                          height={40}
                          sizes="40px"
                          quality={60}
                          style={item.imageZoom ? { transform: `scale(${item.imageZoom})` } : undefined}
                          className={`${item.imageFit === "contain" ? "object-contain" : "object-cover"} w-full h-full p-0.5 hidden dark:block`}
                        />
                      </>
                    ) : (
                      <Image
                        src={item.src}
                        alt={item.title}
                        width={40}
                        height={40}
                        sizes="40px"
                        quality={60}
                        style={item.imageZoom ? { transform: `scale(${item.imageZoom})` } : undefined}
                        className={`${item.imageFit === "contain" ? "object-contain" : "object-cover"} w-full h-full p-0.5`}
                      />
                    )}
                  </div>
                </div>
                <div className="flex flex-col gap-0.5 min-w-0 pr-2 sm:pr-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[15px] font-semibold tracking-[-0.015em] leading-tight text-zinc-900 dark:text-zinc-100 sm:text-[16px]">
                      {item.title === "Vercel OSS Program x VengenceUI" ? (
                        <>
                          <span className="sm:hidden">Vercel OSS Program x VengenceUI</span>
                          <span className="hidden flex-wrap items-center gap-x-2 gap-y-1 align-middle sm:inline-flex">
                            <span className="inline-flex h-10 items-center">
                              Vercel OSS Program
                            </span>
                            <span className="inline-flex h-10 items-center text-[13px] font-semibold leading-none text-zinc-500 dark:text-zinc-500">
                              x
                            </span>
                            <span className="inline-flex h-10 items-center gap-2 leading-none">
                              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-[10px] border border-black/[0.08] bg-[var(--surface-bg)] p-[2px] shadow-[0_1px_2px_rgba(40,30,20,0.05)] dark:border-white/[0.1] dark:bg-[#161618] dark:shadow-none">
                                <span className="inline-flex size-full items-center justify-center overflow-hidden rounded-[7px] border border-black/[0.05] bg-[#fdfbf7] dark:border-white/[0.06] dark:bg-[#1c1c1e]">
                                  <Image
                                    src="/Experience-image/vengenceui-title-bg-less.png"
                                    alt=""
                                    width={113}
                                    height={96}
                                    sizes="40px"
                                    quality={60}
                                    aria-hidden="true"
                                    className="h-[18px] w-[21px] -translate-x-px translate-y-px rotate-180 object-contain"
                                  />
                                </span>
                              </span>
                              <span className="inline-flex h-10 items-center">
                                VengenceUI
                              </span>
                            </span>
                          </span>
                        </>
                      ) : (
                        item.title
                      )}
                    </span>
                    {item.type && (
                      <span className="self-center rounded-full border border-black/[0.08] bg-[#ece8df] px-2 py-[1.5px] text-[10.5px] font-medium leading-none text-zinc-700 whitespace-nowrap dark:border-white/[0.09] dark:bg-white/[0.06] dark:text-zinc-300">
                        {item.type}
                      </span>
                    )}
                  </div>
                  <span
                    className={`${item.title === "Vercel OSS Program x VengenceUI" ? "sm:-mt-2" : ""} text-[13.5px] sm:text-[14px] text-zinc-600 dark:text-zinc-400 truncate`}
                  >
                    {item.role}
                  </span>
                </div>
              </div>
              <div className="flex flex-col items-start gap-0.5 text-left pr-5 pl-[52px] shrink-0 sm:mt-0 sm:items-end sm:pl-0 sm:text-right">
                <div className="relative flex items-center text-[12.5px] font-medium text-zinc-700 dark:text-zinc-200 sm:text-[13px] tabular-nums">
                  <span>{item.dates}</span>
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    className={`w-3.5 h-3.5 text-zinc-400 absolute -right-5 top-1/2 -translate-y-1/2 -mt-[0.5px] transition-transform duration-300 ${isOpen ? "rotate-180" : ""
                      }`}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  >
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </div>
                <span className="text-[12px] text-zinc-500 dark:text-zinc-500 sm:text-[12.5px]">
                  {item.location}
                </span>
              </div>
            </div>

            {/* Expandable Details Section */}
            <div
              className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.33,1,0.68,1)] ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                }`}
            >
              <div className="overflow-hidden">
                <div
                  className={`${isOpen ? "pb-5 pt-1 opacity-100 translate-y-0" : "pb-0 pt-0 opacity-0 -translate-y-2"
                    } transition-all duration-500 ease-[cubic-bezier(0.33,1,0.68,1)] px-3 sm:pl-[56px] sm:pr-4 text-[14px] text-zinc-600 dark:text-zinc-400`}
                >
                  {item.metrics && (
                    <div className="relative -ml-6 -mr-8 mb-4">
                      <div className="grid max-w-full grid-cols-2 pl-6 pr-8 sm:grid-cols-4">
                        {item.metrics.map((metric) => (
                          <div
                            key={metric.label}
                            className="relative min-w-0 px-3 py-2"
                          >
                            <p
                              className={`${metric.value.includes(" - ") ? "text-[13px]" : "text-[16px]"} whitespace-nowrap font-bold leading-none text-zinc-900 dark:text-zinc-100`}
                            >
                              {metric.value}
                            </p>
                            <p className="mt-1 text-[10px] font-medium uppercase text-zinc-500 dark:text-zinc-400">
                              {metric.label}
                            </p>
                          </div>
                        ))}
                      </div>
                      </div>
                  )}

                  {isOpen && item.screenshot && (
                    <div className="relative mb-4 overflow-hidden bg-black">
                      <Image
                        src={item.screenshot}
                        alt={`${item.title} analytics screenshot`}
                        width={1400}
                        height={1050}
                        sizes="(min-width: 768px) 40vw, calc(100vw - 3rem)"
                        quality={70}
                        className="h-auto w-full object-cover"
                      />
                    </div>
                  )}

                  <DescriptionPointList description={item.description} />

                  {item.tech && (
                    <div className="flex flex-wrap gap-2 mt-4">
                      {item.tech.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-full border border-black/[0.09] bg-[var(--surface-bg)] px-2.5 py-0.5 text-[11px] font-medium text-zinc-700 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-zinc-400"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
