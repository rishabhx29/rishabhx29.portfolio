import type { ComponentType } from "react";
import { Network, Search } from "lucide-react";
import {
  SiNextdotjs,
  SiTypescript,
  SiReact,
  SiThreedotjs,
  SiPrisma,
  SiCloudflare,
  SiLangchain,
  SiNodedotjs,
  SiFramer,
  SiTailwindcss,
  SiBun,
  SiEslint,
  SiRadixui,
  SiChartdotjs,
  SiGithub,
  SiFastapi,
  SiRedis,
  SiCelery,
  SiTldraw,
  SiCss,
  SiPython,
  SiAnthropic,
  SiClaude,
  SiGooglegemini,
  SiMeta,
  SiRust,
  SiTauri,
  SiElectron,
  SiSqlite,
  SiOllama,
  SiSvelte,
} from "react-icons/si";

export type TechIcon = ComponentType<{ className?: string }>;
export type TechKey =
  | "next" | "ts" | "react" | "three" | "prisma" | "cloud" | "langchain" | "langgraph" | "rag"
  | "node" | "motion" | "tailwind" | "bun" | "eslint" | "radixui" | "charts" | "github" | "fastapi"
  | "redis" | "celery" | "tldraw" | "css3" | "python" | "anthropic" | "claude" | "gemini" | "llama"
  | "rust" | "tauri" | "electron" | "sqlite" | "ollama" | "svelte";

export type TechItem = TechKey | { label: string; tooltip?: string; };

type ProjectStatus = "live" | "building" | "not-started";

export interface Project {
  slug: string;
  title: string;
  imageTitle: string;
  src: string;
  srcDark?: string;
  video: string;
  description: string;
  detailedDescription?: string;
  tech: TechItem[];
  github: string;
  live: string;
  starsText?: string;
  backgroundImage?: string;
  hasPin: boolean;
  status?: ProjectStatus;
}

export const iconMap: Record<TechKey, TechIcon> = {
  next: SiNextdotjs, ts: SiTypescript, react: SiReact, three: SiThreedotjs, prisma: SiPrisma,
  cloud: SiCloudflare, langchain: SiLangchain, langgraph: Network, rag: Search, node: SiNodedotjs,
  motion: SiFramer, tailwind: SiTailwindcss, bun: SiBun, eslint: SiEslint, radixui: SiRadixui,
  charts: SiChartdotjs, github: SiGithub, fastapi: SiFastapi, redis: SiRedis, celery: SiCelery,
  tldraw: SiTldraw, css3: SiCss, python: SiPython, anthropic: SiAnthropic, claude: SiClaude,
  gemini: SiGooglegemini, llama: SiMeta, rust: SiRust, tauri: SiTauri, electron: SiElectron,
  sqlite: SiSqlite, ollama: SiOllama, svelte: SiSvelte,
};

export const techNames: Record<TechKey, string> = {
  next: "Next.js", ts: "TypeScript", react: "React", three: "Three.js", prisma: "Prisma",
  cloud: "Cloudflare", langchain: "LangChain", langgraph: "LangGraph", rag: "RAG",
  node: "Node.js", motion: "Framer Motion", tailwind: "Tailwind CSS", bun: "Bun", eslint: "ESLint",
  radixui: "Radix UI", charts: "Charts", github: "GitHub API", fastapi: "FastAPI", redis: "Redis",
  celery: "Celery", tldraw: "tldraw", css3: "CSS3", python: "Python", anthropic: "Anthropic",
  claude: "Claude", gemini: "Gemini", llama: "LLaMA", rust: "Rust", tauri: "Tauri",
  electron: "Electron", sqlite: "SQLite", ollama: "Ollama", svelte: "Svelte",
};

export const projectsData: Project[] = [
  {
    slug: "serumui",
    title: "SerumUI",
    imageTitle: "Blood Component Library",
    src: "/project-image/SerumUI.png",
    video: "",
    description: "Copy-paste UI library for Blood: 91 animated components, shaders, and palettes you can try in the browser.",
    detailedDescription: "Native copy-paste component library for the Blood programming language. 91 components cover buttons, editors, particle scenes and shaders, with live browser previews, six palettes, and a registry installer. Shader components compile to WebAssembly and run with WebGPU, falling back to WebGL2.",
    tech: [{ label: "Blood" }, "python", "cloud", { label: "WebGPU" }, { label: "WASM" }],
    github: "https://github.com/rishabhx29/serumui",
    live: "https://serumbits.pages.dev/",
    starsText: "40",
    backgroundImage: "/project-bg/serumui.webp",
    hasPin: true,
    status: "live",
  },
  {
    slug: "tessera",
    title: "Tessera",
    imageTitle: "Offline File Search",
    src: "/project-image/Tessera-home.png",
    video: "",
    description: "One offline search bar for the words inside screenshots and documents, and for what pictures show.",
    detailedDescription: "Local-first Windows search that indexes the words inside screenshots and PDFs, the text in every document, and a description of what each image shows. OCR, vision and text embeddings all run on your machine. No account, no cloud, no telemetry.",
    tech: ["tauri", "rust", "react", "ts", "sqlite", { label: "ONNX" }],
    github: "https://github.com/rishabhx29/tessera",
    live: "",
    backgroundImage: "/project-bg/tessera.webp",
    hasPin: false,
    status: "live",
  },
  {
    slug: "velokey",
    title: "VeloKey",
    imageTitle: "Typing Test Platform",
    src: "/project-image/Velokey-light.png",
    srcDark: "/project-image/Velokey-dark.png",
    video: "",
    description: "Minimalist, distraction-free typing performance platform with live telemetry, custom sounds, and speed analytics.",
    detailedDescription: "Minimalist, distraction-free typing performance platform featuring timed and word-count drills, real-time WPM telemetry and consistency charts, interactive virtual keyboard mirroring, and Web Audio per-key acoustic feedback.",
    tech: ["next", "ts", "react", "tailwind", "cloud", "charts"],
    github: "https://github.com/rishabhx29/velokey",
    live: "https://velokey.vercel.app/",
    backgroundImage: "/project-bg/velokey.webp",
    hasPin: false,
    status: "live",
  },
  {
    slug: "traceon",
    title: "Traceon",
    imageTitle: "Codebase Analysis",
    src: "/project-image/Traceon.png",
    video: "",
    description: "Unified codebase analysis and profile DNA checker powered by AI for intuitive developer experiences.",
    detailedDescription: "Unified codebase analysis and developer intelligence platform that maps repository architecture into interactive dependency graphs via AST worker threads, calculates blast-radius impact scores, and evaluates engineering capability using LLM-powered profile DNA.",
    tech: ["next", "ts", "react", "tailwind", "llama"],
    github: "https://github.com/rishabhx29/Traceon",
    live: "https://traceon.vercel.app/",
    backgroundImage: "/project-bg/traceon.webp",
    hasPin: true,
    status: "live",
  },
  {
    slug: "todoke",
    title: "Todoke",
    imageTitle: "Verified LAN File Sharing",
    src: "/project-image/Todoke.png",
    video: "",
    description: "Free, open-source cross-platform file sharing over LAN — parallel QUIC streams with BLAKE3 receipts.",
    detailedDescription: "Cross-platform desktop and CLI file transfer built in Rust and Tauri 2. Streams files over parallel QUIC (quinn) channels with mDNS discovery, content-defined chunking (fastcdc), BLAKE3 verification per chunk, Ed25519 TOFU device identities, and reconcile-from-disk resume.",
    tech: ["rust", "tauri", "svelte", "ts", { label: "QUIC" }, { label: "BLAKE3" }],
    github: "https://github.com/rishabhx29/todoke",
    live: "https://todokeweb.vercel.app",
    backgroundImage: "/project-bg/tessera.webp",
    hasPin: false,
    status: "building",
  },
  {
    slug: "mitra",
    title: "Mitra",
    imageTitle: "Offline Voice Assistant",
    src: "/project-image/Mitra-home.png",
    video: "",
    description: "Jarvis-style desktop assistant that listens, understands and acts, fully offline.",
    detailedDescription: "Offline Windows assistant. Press Ctrl+Shift+Space and speak in English, Hindi or Hinglish. Mitra opens apps, writes notes, sets reminders and drives coding tools, and every action needs your permission. Speech runs on Vosk and answers come from a local Ollama model, so no API keys are needed.",
    tech: ["electron", "react", "ts", "three", { label: "Vosk" }, "ollama"],
    github: "https://github.com/rishabhx29/mitra",
    live: "",
    backgroundImage: "/project-bg/mitra.webp",
    hasPin: true,
    status: "live",
  },
];
