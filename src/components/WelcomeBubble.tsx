"use client";

import { useEffect, useState } from "react";

export function WelcomeBubble() {
  const [visible, setVisible] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const show = window.setTimeout(() => setVisible(true), 450);
    const leave = window.setTimeout(() => setLeaving(true), 3200);
    const hide = window.setTimeout(() => setVisible(false), 3700);

    return () => {
      window.clearTimeout(show);
      window.clearTimeout(leave);
      window.clearTimeout(hide);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute -top-8 left-[72px] z-20 transition-all duration-500 ease-out motion-reduce:transition-none md:-top-10 md:left-[92px] ${
        leaving ? "translate-y-1 opacity-0" : "translate-y-0 opacity-100"
      }`}
    >
      <div className="relative whitespace-nowrap rounded-[7px] border border-black/[0.12] bg-white px-2.5 py-1.5 text-[11px] leading-none text-zinc-700 shadow-[0_4px_16px_rgba(24,24,27,0.10)] after:absolute after:-bottom-[5px] after:left-4 after:h-2 after:w-2 after:rotate-45 after:border-b after:border-l after:border-black/[0.12] after:bg-white dark:border-white/[0.14] dark:bg-[#171717] dark:text-zinc-200 dark:shadow-[0_6px_20px_rgba(0,0,0,0.35)] dark:after:border-white/[0.14] dark:after:bg-[#171717]">
        hey there. make yourself at home.
      </div>
    </div>
  );
}
