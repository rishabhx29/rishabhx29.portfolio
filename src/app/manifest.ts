import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Rishabh Tripathi Portfolio | VIT Chennai",
    short_name: "Rishabh Portfolio",
    description:
      "Rishabh Tripathi (rishabhx29) — B.Tech CSE (AI & Robotics) at VIT Chennai, CGPA 9.01/10. Full-stack engineer; 15 PRs merged into Mantine, T3 Code and Celery.",
    start_url: "/",
    display: "standalone",
    background_color: "#0f0f10",
    theme_color: "#0f0f10",
    icons: [
      {
        src: "/icon.png",
        sizes: "256x256",
        type: "image/png",
      },
    ],
  };
}
