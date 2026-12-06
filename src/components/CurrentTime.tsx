"use client";

import { useEffect, useState } from "react";

function TwoDots() {
  return (
    <div className="mx-0.5 sm:mx-1 flex flex-col gap-2 -translate-x-[2px] sm:-translate-x-[3px]">
      <div className="w-[2px] h-[2px] bg-zinc-400 dark:bg-zinc-500"></div>
      <div className="w-[2px] h-[2px] bg-zinc-400 dark:bg-zinc-500"></div>
    </div>
  );
}

export function CurrentTime({
  variant = "display",
}: Readonly<{ variant?: "display" | "compact" }>) {
  const [time, setTime] = useState<Date | null>(null);

  useEffect(() => {
    const initialTimer = window.setTimeout(() => setTime(new Date()), 0);
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => {
      window.clearTimeout(initialTimer);
      clearInterval(timer);
    };
  }, []);

  if (!time) {
    if (variant === "compact") {
      return <span className="text-[11px] tabular-nums text-current opacity-0">--:--</span>;
    }
    return (
      <div className="flex items-center opacity-0">
        <div 
          className="text-[20px] sm:text-[24px] tracking-[0.15em] text-zinc-600 dark:text-zinc-400" 
          style={{ fontFamily: 'var(--font-doto), monospace', fontWeight: 700 }}
        >
          00.00.00
        </div>
      </div>
    );
  }

  const hours = time.getHours().toString().padStart(2, "0");
  const minutes = time.getMinutes().toString().padStart(2, "0");
  const seconds = time.getSeconds().toString().padStart(2, "0");

  if (variant === "compact") {
    return (
      <time
        dateTime={`${hours}:${minutes}`}
        aria-label={`Current time: ${hours}:${minutes}`}
        className="text-[11px] font-medium tabular-nums tracking-normal text-current opacity-80"
      >
        {hours}:{minutes}
      </time>
    );
  }

  return (
    <div
      className="flex items-center h-[24px]"
      role="timer"
      aria-label={`Current time: ${hours}:${minutes}:${seconds}`}
    >
      <div 
        className="text-[20px] sm:text-[24px] tracking-[0.15em] flex items-center text-zinc-600 dark:text-zinc-400 h-full" 
        style={{ fontFamily: 'var(--font-doto), monospace', fontWeight: 700 }}
        aria-hidden="true"
      >
        <span>{hours}</span>
        <TwoDots />
        <span>{minutes}</span>
        <TwoDots />
        <span>{seconds}</span>
      </div>
    </div>
  );
}
