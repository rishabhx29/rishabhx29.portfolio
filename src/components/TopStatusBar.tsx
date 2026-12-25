import { CurrentTime } from "@/components/CurrentTime";
import { LatestPushChip } from "@/components/LatestPushChip";
import { ProfileViews } from "@/components/ProfileViews";
import { TopControls } from "@/components/TopControls";

export function TopStatusBar() {
  return (
    <header
      aria-label="Site status and controls"
      className="mx-auto flex max-w-[800px] items-center justify-between gap-2 px-1"
    >
      <div className="status-pill-grid flex min-w-0 items-center gap-2 rounded-full border border-black/[0.1] bg-[var(--surface-bg)]/85 px-3 py-1.5 text-[11px] text-zinc-700 shadow-[0_4px_16px_rgba(28,22,16,0.08)] backdrop-blur-md dark:border-white/[0.12] dark:bg-[#121214]/70 dark:text-zinc-200 dark:shadow-[0_6px_20px_rgba(0,0,0,0.35)]">
        <span className="truncate">Pune, India</span>
        <span aria-hidden="true" className="opacity-45">·</span>
        <CurrentTime variant="compact" />
        <span aria-hidden="true" className="opacity-45">·</span>
        <ProfileViews variant="chip" className="text-zinc-700 dark:text-zinc-200" />
        <LatestPushChip />
      </div>
      <nav
        aria-label="Site controls"
        className="status-pill-grid flex shrink-0 items-center rounded-full border border-black/[0.1] bg-[var(--surface-bg)]/85 px-1.5 py-1 shadow-[0_4px_16px_rgba(28,22,16,0.08)] backdrop-blur-md dark:border-white/[0.12] dark:bg-[#121214]/70 dark:shadow-[0_6px_20px_rgba(0,0,0,0.35)]"
      >
        <TopControls />
      </nav>
    </header>
  );
}
