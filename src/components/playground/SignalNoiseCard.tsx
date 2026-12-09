"use client";

import { useMemo, useState } from "react";

const CLEAN_LINE = 'const ship = () => deploy({ branch: "main", confidence: 0.91 });';
const NOISE_GLYPHS = ["▓", "▒", "░", "~", "/", "\\", "§", "@"];

function getMood(noise: number) {
  if (noise < 18) return "review approved";
  if (noise < 38) return "a little tired";
  if (noise < 58) return "questionable but readable";
  if (noise < 78) return "why is this passing";
  return "it compiled somehow";
}

function garbleLine(line: string, noise: number) {
  let text = line;
  if (noise >= 24) text = text.replace("ship", "ship_2_final");
  if (noise >= 42) text = text.replace("confidence: 0.91", "confidence: 0.91??");
  if (noise >= 62) text = text.replace("deploy", "deployy");
  if (noise >= 80) text = text.replace("branch:", "branch??:");
  if (noise >= 92) text = text.replace("});", "}); // send it");

  const intensity = noise / 100;
  return text
    .split("")
    .map((character, index) => {
      const seed = (index * 29 + 17) % 100;
      if (character !== " " && seed < intensity * 26) {
        return NOISE_GLYPHS[(index + noise) % NOISE_GLYPHS.length];
      }
      if (character === " " && seed < intensity * 18) return "  ";
      return character;
    })
    .join("");
}

export function SignalNoiseCard() {
  const [noise, setNoise] = useState(0);
  const garbled = useMemo(() => garbleLine(CLEAN_LINE, noise), [noise]);
  const mood = getMood(noise);

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[9px] font-medium tracking-[0.16em] text-zinc-400 dark:text-zinc-500">
            signal / noise
          </p>
          <p className="mt-1.5 text-[14px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Same line, different brain.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-black/[0.08] bg-white/60 px-2.5 py-1 font-mono text-[9px] tracking-[0.12em] text-zinc-500 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-zinc-400">
          <span className="flex h-3 items-end gap-0.5" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((bar) => (
              <span
                key={bar}
                className="w-0.5 rounded-full bg-[#b98d5f] dark:bg-[#d6bea0]"
                style={{ height: `${3 + ((noise + bar * 17) % 9)}px` }}
              />
            ))}
          </span>
          {String(noise).padStart(2, "0")}% NOISE
        </span>
      </div>

      <div className="mt-4 rounded-xl border border-black/[0.06] bg-[#f4eee5] p-3 dark:border-white/[0.07] dark:bg-[#151311]">
        <div className="flex items-center justify-between font-mono text-[8px] tracking-[0.14em] text-zinc-400 dark:text-zinc-500">
          <span>9AM BRAIN</span>
          <span>2AM BRAIN</span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={noise}
          onChange={(event) => setNoise(Number(event.target.value))}
          aria-label="Signal noise level"
          aria-valuetext={`${noise}% noise, ${mood}`}
          className="mt-2 w-full cursor-pointer accent-[#b98d5f] dark:accent-[#d6bea0]"
        />
        <div className="relative mt-3 min-h-[62px] overflow-hidden rounded-lg border border-black/[0.05] bg-white/65 p-3 dark:border-white/[0.06] dark:bg-black/25">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(to_bottom,transparent_0px,transparent_3px,rgba(120,100,80,0.08)_4px)] dark:bg-[repeating-linear-gradient(to_bottom,transparent_0px,transparent_3px,rgba(214,190,160,0.07)_4px)]"
            style={{ opacity: noise / 100 }}
          />
          <code className="relative block break-words font-mono text-[11px] leading-relaxed text-zinc-700 dark:text-zinc-200">
            {garbled}
          </code>
          <span
            aria-hidden="true"
            className="relative mt-1 inline-block h-3 w-1.5 translate-y-0.5 animate-pulse bg-[#b98d5f] motion-reduce:animate-none dark:bg-[#d6bea0]"
          />
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 font-mono text-[9px] tracking-[0.1em] text-zinc-500 dark:text-zinc-400">
        <span>{mood}</span>
        <span>DRAG TO DEGRADE</span>
      </div>
    </div>
  );
}
