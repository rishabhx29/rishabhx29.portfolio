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
  { name: "React", icon: SiReact, color: "#61DAFB" },
  { name: "Next.js", icon: SiNextdotjs, color: "currentColor" },
  { name: "Node.js", icon: SiNodedotjs, color: "#5FA04E" },
  { name: "Tailwind CSS", icon: SiTailwindcss, color: "#06B6D4" },
  { name: "Rust", icon: SiRust, color: "#DEA584" },
  { name: "Tauri", icon: SiTauri, color: "#24C8D8" },
  { name: "Electron", icon: SiElectron, color: "#47848F" },
  { name: "SQLite", icon: SiSqlite, color: "#4FA3D1" },
  { name: "Python", icon: SiPython, color: "#3776AB" },
  { name: "FastAPI", icon: SiFastapi, color: "#009688" },
  { name: "PostgreSQL", icon: SiPostgresql, color: "#5B9BD5" },
  { name: "Supabase", icon: SiSupabase, color: "#3FCF8E" },
  { name: "Redis", icon: SiRedis, color: "#DC382D" },
  { name: "Celery", icon: SiCelery, color: "#37814A" },
  { name: "Docker", icon: SiDocker, color: "#2496ED" },
  { name: "Kubernetes", icon: SiKubernetes, color: "#326CE5" },
  { name: "Vercel", icon: SiVercel, color: "currentColor" },
  { name: "Git", icon: SiGit, color: "#F05033" },
  { name: "AWS", icon: FaAws, color: "#FF9900" },
  { name: "Kotlin", icon: SiKotlin, color: "#7F52FF" },
  { name: "Jetpack Compose", icon: SiJetpackcompose, color: "#3DDC84" },
  { name: "LangChain", icon: SiLangchain, color: "currentColor" },
  { name: "Ollama", icon: SiOllama, color: "currentColor" },
  { name: "ONNX", icon: SiOnnx, color: "currentColor" },
  { name: "LLaMA", icon: SiMeta, color: "#0866FF" },
];

export function StackSection() {
  return (
    <div className="relative pt-6 pb-2">
      <div className="flex flex-wrap gap-2 sm:gap-2.5 items-center">
        {skills.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.name}
              role="img"
              aria-label={item.name}
              tabIndex={0}
              className="group relative grid size-11 shrink-0 place-items-center rounded-xl border border-black/[0.07] bg-white/60 text-zinc-700 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-black/15 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-zinc-300 dark:hover:border-white/[0.16] dark:hover:bg-white/[0.08] dark:focus-visible:ring-zinc-500"
            >
              <Icon
                aria-hidden="true"
                size={20}
                style={{ color: item.color }}
                className="opacity-80 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-8 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full border border-black/5 bg-zinc-900 px-2 py-1 text-[10px] font-medium text-white opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 dark:border-white/10 dark:bg-zinc-100 dark:text-zinc-900"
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
