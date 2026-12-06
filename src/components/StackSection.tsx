import type { IconType } from "react-icons";
import {
  SiPython,
  SiTypescript,
  SiFastapi,
  SiNextdotjs,
  SiPostgresql,
  SiDocker,
  SiGit,
  SiReact,
  SiKubernetes,
  SiRedis,
  SiTailwindcss,
  SiSupabase,
  SiVuedotjs,
  SiPrometheus,
  SiVercel,
  SiDjango,
  SiSpringboot,
  SiLangchain,
  SiOllama,
  SiFirebase,
  SiMysql,
} from "react-icons/si";
import { FaJava } from "react-icons/fa6";

interface StackItem {
  name: string;
  icon: IconType;
  color: string;
}

interface StackCategory {
  title: string;
  description: string;
  items: StackItem[];
}

const stackCategories: StackCategory[] = [
  {
    title: "Every day",
    description: "What I open without thinking about it",
    items: [
      { name: "Python", icon: SiPython, color: "#3776AB" },
      { name: "TypeScript", icon: SiTypescript, color: "#3178C6" },
      { name: "React", icon: SiReact, color: "#61DAFB" },
      { name: "FastAPI", icon: SiFastapi, color: "#009688" },
      { name: "Next.js", icon: SiNextdotjs, color: "currentColor" },
      { name: "PostgreSQL", icon: SiPostgresql, color: "#5B9BD5" },
      { name: "Git", icon: SiGit, color: "#F05033" },
    ],
  },
  {
    title: "Often",
    description: "Reached for whenever the problem calls for it",
    items: [
      { name: "Kubernetes", icon: SiKubernetes, color: "#4F8BD6" },
      { name: "Redis", icon: SiRedis, color: "#DC382D" },
      { name: "Tailwind", icon: SiTailwindcss, color: "#06B6D4" },
      { name: "Supabase", icon: SiSupabase, color: "#3FCF8E" },
      { name: "Vue", icon: SiVuedotjs, color: "#42B883" },
      { name: "Prometheus", icon: SiPrometheus, color: "#E6522C" },
      { name: "Vercel", icon: SiVercel, color: "currentColor" },
      { name: "Docker", icon: SiDocker, color: "#2496ED" },
    ],
  },
  {
    title: "When it fits",
    description: "Used in anger at least once, happy to again",
    items: [
      { name: "Java", icon: FaJava, color: "#E76F00" },
      { name: "Django", icon: SiDjango, color: "#44B78B" },
      { name: "Spring Boot", icon: SiSpringboot, color: "#6DB33F" },
      { name: "LangChain", icon: SiLangchain, color: "#A78BFA" },
      { name: "Ollama", icon: SiOllama, color: "currentColor" },
      { name: "Firebase", icon: SiFirebase, color: "#FFCA28" },
      { name: "MySQL", icon: SiMysql, color: "#6FA8DC" },
    ],
  },
];

export function StackSection() {
  return (
    <div className="relative pt-6 pb-2 space-y-8 sm:space-y-9">
      {stackCategories.map((category) => (
        <div
          key={category.title}
          className="flex flex-col sm:flex-row items-start gap-7 sm:gap-6"
        >
          {/* Category label stays; the badges themselves are logo-only. */}
          <div className="w-full sm:w-[150px] sm:shrink-0">
            <h3 className="text-[14px] sm:text-[15px] font-semibold text-zinc-900 dark:text-zinc-100 tracking-tight">
              {category.title}
            </h3>
            <p className="text-[12px] text-zinc-500 dark:text-zinc-400 mt-1 leading-relaxed max-w-[200px]">
              {category.description}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 sm:gap-2.5 flex-1 items-center">
            {category.items.map((item) => {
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
      ))}
    </div>
  );
}
