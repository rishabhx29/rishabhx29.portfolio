import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Rishabh Tripathi Portfolio | VIT Chennai",
    short_name: "Rishabh Portfolio",
    description:
      "Rishabh Tripathi (rishabhx29) — B.Tech CSE (AI & Robotics) at VIT Chennai, CGPA 9.01/10. Full-stack engineer; 17 upstream PRs merged into Mantine, T3 Code, Celery and fiedri.",
    start_url: "/",
    display: "standalone",
    background_color: "#f4f1ea",
    theme_color: "#f4f1ea",
    icons: [
      {
        src: "/icon.png",
        sizes: "256x256",
        type: "image/png",
      },
    ],
  };
}
