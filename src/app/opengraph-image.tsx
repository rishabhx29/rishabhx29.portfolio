/* eslint-disable @next/next/no-img-element -- Satori only renders raw <img> tags. */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt =
  "Rishabh Tripathi — B.Tech CSE (AI & Robotics) at VIT Chennai, full-stack engineer and open-source contributor";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const runtime = "nodejs";

const PROJECTS = ["Tessera", "VeloKey", "Traceon", "Todoke"];

const serifFont = readFile(join(process.cwd(), "src/assets/InstrumentSerif-Regular.ttf"));
const bannerImage = readFile(join(process.cwd(), "src/assets/og-banner.jpg")).then(
  (buffer) => `data:image/jpeg;base64,${buffer.toString("base64")}`,
);
const avatarImage = readFile(
  join(process.cwd(), "public/Playground/SHINCHAN IS HACKER.jpg"),
).then((buffer) => `data:image/jpeg;base64,${buffer.toString("base64")}`);

/**
 * Social share card. Uses the pixel-city banner and the Shinchan avatar so the
 * preview carries the same personality as the site instead of a generic
 * text-only card. Built with Satori so it stays in the codebase.
 */
export default async function OpenGraphImage() {
  const [serif, banner, avatar] = await Promise.all([serifFont, bannerImage, avatarImage]);

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          position: "relative",
          overflow: "hidden",
          background: "#f7f5f0",
          color: "#18181b",
          fontFamily: "sans-serif",
        }}
      >
        {/* Banner strip across the top, fading into the cream page color. */}
        <img
          src={banner}
          alt=""
          width={1200}
          height={300}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: 1200,
            height: 300,
            objectFit: "cover",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: 1200,
            height: 300,
            display: "flex",
            backgroundImage:
              "linear-gradient(180deg, rgba(9,9,11,0.22) 0%, rgba(9,9,11,0) 40%, rgba(247,245,240,0) 70%, #f7f5f0 100%)",
          }}
        />

        <div
          style={{
            position: "absolute",
            top: 40,
            left: 72,
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "10px 18px",
            borderRadius: 999,
            background: "rgba(9,9,11,0.62)",
            color: "#fafafa",
            fontSize: 18,
            fontWeight: 700,
            letterSpacing: 3,
          }}
        >
          <div
            style={{
              display: "flex",
              width: 10,
              height: 10,
              borderRadius: 10,
              background: "#fb923c",
            }}
          />
          PORTFOLIO / 2026
        </div>
        <div
          style={{
            position: "absolute",
            top: 40,
            right: 72,
            display: "flex",
            padding: "10px 18px",
            borderRadius: 999,
            background: "rgba(9,9,11,0.62)",
            color: "#fafafa",
            fontSize: 18,
            letterSpacing: 1,
          }}
        >
          www.rishabhx29.me
        </div>

        {/* Avatar overlaps the banner edge, anchored to the text block. */}
        <div
          style={{
            position: "absolute",
            top: 214,
            left: 72,
            width: 188,
            height: 188,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 999,
            background: "#f97316",
          }}
        >
          <div
            style={{
              display: "flex",
              width: 176,
              height: 176,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 999,
              background: "#f7f5f0",
            }}
          >
            <img
              src={avatar}
              alt=""
              width={164}
              height={164}
              style={{ width: 164, height: 164, borderRadius: 999, objectFit: "cover" }}
            />
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            top: 328,
            left: 300,
            width: 828,
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <div
            style={{
              display: "flex",
              fontFamily: "Instrument Serif",
              fontSize: 76,
              fontWeight: 400,
              letterSpacing: -1.5,
              lineHeight: 1.05,
              color: "#18181b",
            }}
          >
            Rishabh Tripathi
          </div>
          <div style={{ display: "flex", fontSize: 30, color: "#3f3f46", lineHeight: 1.25 }}>
            B.Tech CSE (AI &amp; Robotics) · VIT Chennai
          </div>
          <div style={{ display: "flex", fontSize: 22, color: "#71717a" }}>
            Full-stack engineer · Pune, India · @rishabhx29
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            left: 72,
            right: 72,
            bottom: 52,
            display: "flex",
            flexDirection: "column",
            gap: 18,
          }}
        >
          <div style={{ display: "flex", width: "100%", height: 1, background: "#e4e4e7" }} />
          <div
            style={{
              display: "flex",
              width: "100%",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", gap: 12 }}>
              {PROJECTS.map((project) => (
                <div
                  key={project}
                  style={{
                    display: "flex",
                    padding: "10px 18px",
                    borderRadius: 999,
                    border: "1px solid #d4d4d8",
                    fontSize: 22,
                    color: "#52525b",
                  }}
                >
                  {project}
                </div>
              ))}
            </div>
            <div style={{ display: "flex", fontSize: 20, color: "#a1a1aa" }}>
              React · Next.js · TypeScript
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [{ name: "Instrument Serif", data: serif, style: "normal", weight: 400 }],
    },
  );
}
