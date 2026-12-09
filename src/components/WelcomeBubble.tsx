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
      className={`pointer-events-none absolute -top-9 left-[70px] z-20 transition-all duration-500 ease-out motion-reduce:transition-none md:-top-11 md:left-[90px] ${
        leaving ? "translate-y-1 scale-95 opacity-0" : "translate-y-0 scale-100 opacity-100"
      }`}
    >
      <div className="relative whitespace-nowrap rounded-[18px] border border-[#d6bea0]/55 bg-[#fffdf9]/95 px-3 py-2 text-[11px] font-medium leading-none tracking-[-0.01em] text-[#3a2f24] shadow-[0_10px_30px_rgba(86,60,32,0.12)] backdrop-blur-md dark:border-[#d6bea0]/20 dark:bg-[#1b1714]/95 dark:text-zinc-100 dark:shadow-[0_12px_34px_rgba(0,0,0,0.4)]">
        hey there. welcome in.
        <span className="absolute -bottom-2 left-3.5 h-2.5 w-2.5 rounded-full border border-[#d6bea0]/55 bg-[#fffdf9] dark:border-[#d6bea0]/20 dark:bg-[#1b1714]" />
        <span className="absolute -bottom-[17px] left-1 h-1.5 w-1.5 rounded-full border border-[#d6bea0]/45 bg-[#fffdf9] dark:border-[#d6bea0]/20 dark:bg-[#1b1714]" />
      </div>
    </div>
  );
}
