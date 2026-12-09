"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useCallback, useEffect, useSyncExternalStore } from "react";
import {
  isAudioMuted,
  playSound,
  setAudioMuted,
  subscribeAudioMuted,
} from "@/lib/audio";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "rishabh-sound-muted";

export function SoundToggle({ className }: Readonly<{ className?: string }>) {
  const muted = useSyncExternalStore(
    subscribeAudioMuted,
    isAudioMuted,
    () => false,
  );

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored !== null) setAudioMuted(stored === "true");
  }, []);

  const toggle = useCallback(() => {
    const next = !muted;
    setAudioMuted(next);
    window.localStorage.setItem(STORAGE_KEY, String(next));
    if (!next) void playSound("/sounds/click-003.mp3", { volume: 0.4 });
  }, [muted]);

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={muted ? "Turn sound on" : "Turn sound off"}
      aria-pressed={!muted}
      className={cn(
        "flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-zinc-600 transition-colors duration-150 hover:bg-black/[0.04] hover:text-zinc-900 active:scale-95 dark:text-zinc-400 dark:hover:bg-white/[0.06] dark:hover:text-zinc-100",
        className,
      )}
    >
      {muted ? (
        <VolumeX className="h-[18px] w-[18px]" aria-hidden="true" />
      ) : (
        <Volume2 className="h-[18px] w-[18px]" aria-hidden="true" />
      )}
    </button>
  );
}
