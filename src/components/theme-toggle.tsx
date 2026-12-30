"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { flushSync } from "react-dom";
import { useTheme } from "next-themes";
import { playSound } from "@/lib/audio";
import { recordAchievement } from "@/lib/playground/use-achievements";
import { cn } from "@/lib/utils";

type ViewTransition = {
  ready: Promise<void>;
  finished: Promise<void>;
  skipTransition?: () => void;
};

type ViewTransitionDocument = Document & {
  startViewTransition?: (callback: () => void) => ViewTransition;
};

const THEME_TRANSITION_DURATION_MS = 580;
const THEME_TRANSITION_EASING = "cubic-bezier(0.25, 0.85, 0.3, 1)";

let activeTransition: ViewTransition | null = null;
let activeAnimation: Animation | null = null;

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

  if (!mounted) {
    return <div className={cn("h-11 w-11 sm:h-8 sm:w-8", className)} aria-hidden="true" />;
  }

  const isDark = resolvedTheme === "dark";

  const toggleTheme = (event: React.MouseEvent<HTMLButtonElement>) => {
    const nextTheme = isDark ? "light" : "dark";
    const transitionDocument = document as ViewTransitionDocument;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!transitionDocument.startViewTransition || reducedMotion) {
      setTheme(nextTheme);
      return;
    }

    // Cancel any in-flight transition so rapid toggles never stall or queue.
    activeAnimation?.cancel();
    activeAnimation = null;
    activeTransition?.skipTransition?.();

    const rect = event.currentTarget.getBoundingClientRect();
    const x = Math.round(rect.left + rect.width / 2);
    const y = Math.round(rect.top + rect.height / 2);
    const radius = Math.ceil(
      Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y),
      ),
    );
    const clipPath = [
      `circle(0px at ${x}px ${y}px)`,
      `circle(${radius}px at ${x}px ${y}px)`,
    ];

    const root = document.documentElement;
    root.dataset.themeVt = "active";

    let transition: ViewTransition;
    try {
      transition = transitionDocument.startViewTransition(() => {
        // Apply root theme class immediately before the new snapshot is captured
        // and let canvas scenes snap synchronously to the matching frame.
        root.classList.remove("light", "dark");
        root.classList.add(nextTheme);
        root.style.colorScheme = nextTheme;
        window.dispatchEvent(
          new CustomEvent("portfolio:theme-snap", { detail: nextTheme }),
        );
        flushSync(() => {
          setTheme(nextTheme);
        });
      });
    } catch {
      delete root.dataset.themeVt;
      setTheme(nextTheme);
      return;
    }

    activeTransition = transition;

    void transition.ready
      .then(() => {
        if (activeTransition !== transition) return;
        activeAnimation = root.animate(
          { clipPath },
          {
            duration: THEME_TRANSITION_DURATION_MS,
            easing: THEME_TRANSITION_EASING,
            fill: "forwards",
            pseudoElement: "::view-transition-new(root)",
          } as KeyframeAnimationOptions & { pseudoElement: string },
        );
      })
      .catch(() => {});

    void transition.finished
      .finally(() => {
        if (activeTransition === transition) {
          activeTransition = null;
          activeAnimation = null;
          delete root.dataset.themeVt;
        }
      })
      .catch(() => {});
  };

  return (
    <button
      type="button"
      onClick={(event) => {
        void playSound("/sounds/click-003.mp3", { volume: 0.5 });
        if (resolvedTheme !== "dark") recordAchievement("night-owl");
        toggleTheme(event);
      }}
      className={cn(
        "relative z-50 flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-zinc-600 transition-[color,transform] duration-150 hover:text-zinc-900 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:text-zinc-400 dark:hover:text-zinc-100",
        className,
      )}
      aria-label="Toggle theme"
      aria-pressed={isDark}
      data-command-theme-toggle=""
    >
      {isDark ? (
        <Sun className="h-[18px] w-[18px]" />
      ) : (
        <Moon className="h-[18px] w-[18px]" />
      )}
    </button>
  );
}
