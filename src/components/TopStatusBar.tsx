import { CurrentTime } from "@/components/CurrentTime";
import { ProfileViews } from "@/components/ProfileViews";
import { TopControls } from "@/components/TopControls";

export function TopStatusBar() {
  return (
    <div className="mx-auto flex max-w-[800px] items-center justify-between gap-2 px-1">
      <div className="status-pill-grid flex min-w-0 items-center gap-2 rounded-full border border-black/[0.08] bg-[var(--surface-bg)]/70 px-3 py-1.5 text-[11px] text-zinc-700 shadow-sm backdrop-blur-md dark:border-white/[0.14] dark:bg-black/35 dark:text-zinc-200">
        <span className="truncate">Pune, India</span>
        <span aria-hidden="true" className="opacity-55">·</span>
        <CurrentTime variant="compact" />
        <span aria-hidden="true" className="opacity-55">·</span>
        <ProfileViews variant="chip" className="text-zinc-700 dark:text-zinc-200" />
      </div>
      <div className="status-pill-grid flex shrink-0 items-center rounded-full border border-black/[0.08] bg-[var(--surface-bg)]/70 px-1.5 py-1 shadow-sm backdrop-blur-md dark:border-white/[0.14] dark:bg-black/35">
        <TopControls />
      </div>
    </div>
  );
}
