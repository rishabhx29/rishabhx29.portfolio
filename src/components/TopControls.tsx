import { SoundToggle } from "@/components/SoundToggle";
import { ThemeToggle } from "@/components/theme-toggle";

const CONTROL_CLASS =
  "flex h-9 w-9 items-center justify-center rounded-md text-zinc-600 transition-colors duration-150 hover:bg-black/[0.04] hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/[0.06] dark:hover:text-zinc-100";

export function TopControls() {
  return (
    <div className="flex items-center gap-0.5">
      <a
        href="https://github.com/rishabhx29"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="GitHub profile"
        className={CONTROL_CLASS}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[18px] w-[18px]">
          <path
            d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
        </svg>
      </a>
      <SoundToggle />
      <ThemeToggle />
    </div>
  );
}
