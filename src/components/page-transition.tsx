"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const KonamiEasterEgg = dynamic(
  () => import("@/components/konami-easter-egg").then((module) => module.KonamiEasterEgg),
  { ssr: false }
);


export function PageTransition({ children }: Readonly<{ children: React.ReactNode }>) {
  const pathname = usePathname();
  const [canLoadExtras, setCanLoadExtras] = useState(false);
  const [initialPath] = useState(pathname);
  const hasNavigated = pathname !== initialPath;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    if (typeof window === "undefined" || canLoadExtras) return;

    const loadOnInteraction = () => setCanLoadExtras(true);
    window.addEventListener("keydown", loadOnInteraction, { once: true, passive: true });
    return () => {
      window.removeEventListener("keydown", loadOnInteraction);
    };
  }, [canLoadExtras]);

  return (
    <>
      {canLoadExtras && <KonamiEasterEgg />}
      <div
        key={pathname}
        className={`${hasNavigated ? "page-transition " : ""}flex min-h-screen w-full flex-col relative`}
      >
        {children}
      </div>
    </>
  );
}
