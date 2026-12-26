"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { HOME_NAV_LINKS, activeSectionId } from "@/components/section-spy";

export function RightNavbar() {
  const pathname = usePathname();
  const [activeSection, setActiveSection] = useState<string | null>(null);

  useEffect(() => {
    const updateActive = () => {
      const sections = HOME_NAV_LINKS.map(({ id }) => {
        const element = document.getElementById(id);
        return element ? { id, top: element.getBoundingClientRect().top } : null;
      }).filter((section): section is NonNullable<typeof section> => section !== null);

      setActiveSection(
        activeSectionId(sections, {
          height: window.innerHeight,
          scrollY: window.scrollY,
          scrollHeight: document.documentElement.scrollHeight,
        }),
      );
    };

    updateActive();
    window.addEventListener("scroll", updateActive, { passive: true });
    window.addEventListener("resize", updateActive);
    return () => {
      window.removeEventListener("scroll", updateActive);
      window.removeEventListener("resize", updateActive);
    };
  }, []);

  // Only render on the homepage where the #hash sections exist
  if (pathname !== "/") return null;

  return (
    <div
      className="fixed inset-0 z-50 pointer-events-none hidden lg:block"
      style={{ width: 'calc(100vw - var(--removed-body-scroll-bar-size, 0px))' }}
    >
      <nav
        aria-label="Section navigation"
        className="absolute top-[340px] left-[min(calc(50%+432px),calc(100%-116px))] pointer-events-auto flex flex-col gap-3"
      >
        <div className="mb-0.5 font-mono text-[10px] tracking-[0.16em] text-zinc-400 dark:text-zinc-500 uppercase" aria-hidden="true">Index</div>
        {HOME_NAV_LINKS.map((link) => {
          const isActive = activeSection === link.id;
          return (
            <Link
              key={link.name}
              href={`#${link.id}`}
              aria-label={`${link.name} section`}
              // Prefetching every nav destination during hydration produced a
              // ~1s main-thread task on throttled devices. These are in-page
              // anchors, so their targets are already loaded.
              prefetch={false}
              className={`flex items-center gap-2.5 rounded-sm py-0.5 text-[12px] tracking-[0.01em] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:focus-visible:ring-zinc-600 ${isActive
                  ? "font-medium text-zinc-900 dark:text-zinc-100"
                  : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                }`}
            >
              <span aria-hidden="true" className={`h-[1.5px] rounded-full transition-all duration-200 ease-out ${isActive
                  ? "w-3.5 bg-[#8f4426] dark:bg-[#d08962]"
                  : "w-0 bg-transparent"
                }`} />
              {link.name}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
