"use client";

import React, { useState } from "react";
import { Check } from "lucide-react";
import SoftPillButton from "@/components/pixel-perfect/soft-pill-button";

const DISCORD_HANDLE = "rishabhx29";

export function DiscordPillButton({
  icon,
}: Readonly<{
  icon: React.ReactNode;
}>) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard
      ?.writeText(DISCORD_HANDLE)
      .then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      })
      .catch(() => {});
  };

  return (
    <SoftPillButton
      type="button"
      variant="secondary"
      onClick={handleCopy}
      aria-label={copied ? "Copied Discord handle @rishabhx29" : "Copy Discord handle @rishabhx29"}
      className="cursor-pointer px-3.5 py-1.5 !text-[12px]"
    >
      <span className="flex items-center gap-1.5">
        {copied ? (
          <Check aria-hidden="true" className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
        ) : (
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="h-3.5 w-3.5 opacity-75 transition-opacity duration-200 group-hover:opacity-100"
          >
            {icon}
          </svg>
        )}
        {copied ? "Copied @rishabhx29" : "Discord"}
      </span>
    </SoftPillButton>
  );
}
