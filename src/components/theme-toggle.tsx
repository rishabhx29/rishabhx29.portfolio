"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { playSound } from "@/lib/audio";
import { recordAchievement } from "@/lib/playground/use-achievements";
import { cn } from "@/lib/utils";

type CloudState = {
  theme: "light" | "dark";
  leaving: boolean;
};

function subscribeToClient() {
  return () => {};
}

function getClientSnapshot() {
  return true;
}

function getServerSnapshot() {
  return false;
}

function useMounted() {
  return React.useSyncExternalStore(
    subscribeToClient,
    getClientSnapshot,
    getServerSnapshot,
  );
}

export function ThemeToggle({ className }: Readonly<{ className?: string }>) {
  const { setTheme, resolvedTheme } = useTheme();
  const mounted = useMounted();
  const [cloud, setCloud] = React.useState<CloudState | null>(null);
  const timersRef = React.useRef<number[]>([]);

  React.useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  if (!mounted) {
    return <div className={cn("h-11 w-11 sm:h-8 sm:w-8", className)} aria-hidden="true" />;
  }

  const isDark = resolvedTheme === "dark";

  const toggleTheme = () => {
    if (cloud) return;

    const nextTheme = isDark ? "light" : "dark";
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reducedMotion) {
      setTheme(nextTheme);
      return;
    }

    setCloud({ theme: nextTheme, leaving: false });
    timersRef.current.push(
      window.setTimeout(() => setTheme(nextTheme), 900),
      window.setTimeout(() => {
        setCloud((current) => current ? { ...current, leaving: true } : current);
      }, 980),
      window.setTimeout(() => setCloud(null), 1360),
    );
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          void playSound("/sounds/click-003.mp3", { volume: 0.5 });
          if (resolvedTheme !== "dark") recordAchievement("night-owl");
          toggleTheme();
        }}
        className={cn(
          "relative z-50 flex h-11 w-11 sm:h-8 sm:w-8 cursor-pointer items-center justify-center rounded-md text-zinc-600 transition-all duration-300 hover:text-zinc-900 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:text-zinc-400 dark:hover:text-zinc-100",
          className,
        )}
        aria-label="Toggle theme"
        aria-pressed={isDark}
      >
        {isDark ? (
          <Sun className="h-[18px] w-[18px]" />
        ) : (
          <Moon className="h-[18px] w-[18px]" />
        )}
      </button>

      {cloud && createPortal(
        <div
          className={cn("theme-cloud", cloud.leaving && "theme-cloud-leaving")}
          data-theme={cloud.theme}
          aria-hidden="true"
        >
          <div className="theme-cloud-shape">
            <span className="theme-cloud-lobe left-[4%] top-[32%] h-[48%] w-[42%]" />
            <span className="theme-cloud-lobe left-[28%] top-[8%] h-[66%] w-[42%]" />
            <span className="theme-cloud-lobe right-[4%] top-[24%] h-[54%] w-[38%]" />
            <span className="theme-cloud-lobe bottom-[2%] left-[16%] h-[48%] w-[64%]" />
            <span className="theme-cloud-lobe bottom-[8%] right-[10%] h-[40%] w-[42%]" />
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
