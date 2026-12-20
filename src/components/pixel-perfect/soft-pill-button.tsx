"use client";
import React from "react";
import { cn } from "@/lib/utils";

type SoftPillVariant = "secondary" | "primary" | "accent";

interface SoftPillButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: SoftPillVariant;
  as?: React.ElementType;
  href?: string;
  target?: string;
  rel?: string;
}

const SoftPillButton = React.forwardRef<HTMLButtonElement, SoftPillButtonProps>(
  ({ className, children, variant = "secondary", as: Comp = "button", ...props }, ref) => {
    const isPrimary = variant === "primary";
    const isAccent = variant === "accent";
    return (
      <Comp
        ref={ref}
        className={cn(
          "group relative inline-flex min-h-11 items-center justify-center rounded-full border px-4 py-2 text-center text-[13px] font-medium tracking-[-0.01em] transition-[background-color,border-color,color,transform,box-shadow] duration-200 active:scale-[0.98] active:duration-[60ms] focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 focus-visible:ring-offset-2 sm:min-h-0 dark:focus-visible:ring-zinc-400 dark:focus-visible:ring-offset-[var(--page-bg)]",
          isPrimary
            ? "border-[#1f1d1a] bg-[#1f1d1a] text-[#faf8f3] shadow-[0_1px_2px_rgba(31,29,26,0.14)] hover:border-[#322e29] hover:bg-[#322e29] dark:border-[#f4f1ea] dark:bg-[#f4f1ea] dark:text-[#141414] dark:shadow-[0_1px_2px_rgba(0,0,0,0.4)] dark:hover:border-[#e6e1d7] dark:hover:bg-[#e6e1d7]"
            : isAccent
              ? "border-[#8f4426] bg-[#8f4426] text-[#faf8f3] shadow-[0_1px_2px_rgba(143,68,38,0.18)] hover:border-[#78371e] hover:bg-[#78371e] dark:border-[#d08962] dark:bg-[#d08962] dark:text-[#171310] dark:hover:border-[#dca07e] dark:hover:bg-[#dca07e]"
              : "border-black/[0.1] bg-[var(--surface-bg)]/90 text-zinc-700 hover:border-black/[0.2] hover:bg-[#ece7dd] hover:text-zinc-900 dark:border-white/[0.1] dark:bg-[#161618] dark:text-zinc-300 dark:hover:border-white/[0.2] dark:hover:bg-[#1f1f22] dark:hover:text-zinc-100",
          className,
        )}
        {...props}
      >
        {children}
      </Comp>
    );
  },
);

SoftPillButton.displayName = "SoftPillButton";

export default SoftPillButton;
