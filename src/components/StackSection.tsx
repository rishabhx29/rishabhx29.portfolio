import type { CSSProperties } from "react";
import type { IconType } from "react-icons";
import {
  SiPython,
  SiTypescript,
  SiFastapi,
  SiNextdotjs,
  SiNodedotjs,
  SiPostgresql,
  SiDocker,
  SiGit,
  SiReact,
  SiKubernetes,
  SiRedis,
  SiTailwindcss,
  SiSupabase,
  SiVercel,
  SiLangchain,
  SiOllama,
  SiRust,
  SiTauri,
  SiElectron,
  SiSqlite,
  SiOnnx,
  SiMeta,
  SiCelery,
  SiKotlin,
  SiJetpackcompose,
} from "react-icons/si";
import { FaAws } from "react-icons/fa6";

interface StackItem {
  name: string;
  icon: IconType;
  color: string;
}

/* One flat grid of the stack backed by shipped projects. The name is
 * intentionally not visible; it lives in the hover tooltip and the
 * accessible label. */
const skills: StackItem[] = [
  { name: "TypeScript", icon: SiTypescript, color: "#3178C6" },
  { name: "React", icon: SiReact, color: "#149ECA" },
  { name: "Next.js", icon: SiNextdotjs, color: "currentColor" },
  { name: "Node.js", icon: SiNodedotjs, color: "#4E8D3E" },
  { name: "Tailwind CSS", icon: SiTailwindcss, color: "#0891B2" },
  { name: "Rust", icon: SiRust, color: "#B85D32" },
  { name: "Tauri", icon: SiTauri, color: "#0E94A8" },
  { name: "Electron", icon: SiElectron, color: "#3E6E78" },
  { name: "SQLite", icon: SiSqlite, color: "#2F7CAE" },
  { name: "Python", icon: SiPython, color: "#3776AB" },
  { name: "FastAPI", icon: SiFastapi, color: "#009688" },
  { name: "PostgreSQL", icon: SiPostgresql, color: "#3B6EA5" },
  { name: "Supabase", icon: SiSupabase, color: "#1E9E68" },
  { name: "Redis", icon: SiRedis, color: "#C83228" },
  { name: "Celery", icon: SiCelery, color: "#37814A" },
  { name: "Docker", icon: SiDocker, color: "#2496ED" },
  { name: "Kubernetes", icon: SiKubernetes, color: "#326CE5" },
  { name: "Vercel", icon: SiVercel, color: "currentColor" },
  { name: "Git", icon: SiGit, color: "#E04A2E" },
  { name: "AWS", icon: FaAws, color: "#D97706" },
  { name: "Kotlin", icon: SiKotlin, color: "#7F52FF" },
  { name: "Jetpack Compose", icon: SiJetpackcompose, color: "#2EA866" },
  { name: "LangChain", icon: SiLangchain, color: "currentColor" },
  { name: "Ollama", icon: SiOllama, color: "currentColor" },
  { name: "ONNX", icon: SiOnnx, color: "currentColor" },
  { name: "LLaMA", icon: SiMeta, color: "#0866FF" },
];

export function StackSection() {
  return (
    <div className="relative pt-7 pb-2">
      <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
        {skills.map((item) => {
          const Icon = item.icon;
          const brandStyle =
            item.color === "currentColor"
              ? undefined
              : ({ "--brand": item.color } as CSSProperties);
          return (
            <div
              key={item.name}
              role="img"
              aria-label={item.name}
              tabIndex={0}
              style={brandStyle}
              className="group relative grid size-11 shrink-0 place-items-center rounded-xl border border-black/[0.09] bg-[var(--surface-bg)]/85 text-zinc-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-black/[0.2] hover:bg-[var(--surface-bg)] hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:border-white/[0.09] dark:bg-[#151517] dark:text-zinc-400 dark:hover:border-white/[0.2] dark:hover:bg-[#1c1c1f] dark:hover:text-zinc-100 dark:focus-visible:ring-zinc-500"
            >
              <Icon
                aria-hidden="true"
                size={19}
                className="transition-colors duration-200 group-hover:text-[var(--brand,currentColor)] group-focus-visible:text-[var(--brand,currentColor)]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-8 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full border border-black/5 bg-[#1f1d1a] px-2.5 py-1 text-[10px] font-medium text-[#faf8f3] opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 dark:border-white/10 dark:bg-[#f4f1ea] dark:text-[#141414]"
              >
                {item.name}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
