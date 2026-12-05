import { ImageResponse } from "next/og";

export const alt = "Rishabh Tripathi — Full-stack engineer and open-source contributor";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const PROJECTS = ["Tessera", "VeloKey", "Traceon", "Todoke"];

/**
 * Social share card. Built with Satori so it stays in sync with the codebase
 * and needs no binary asset in `public/`. Deliberately high-contrast: Twitter,
 * LinkedIn, and Slack all downscale this to a few hundred pixels wide.
 */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          position: "relative",
          overflow: "hidden",
          background: "#09090b",
          color: "#fafafa",
        }}
      >
        {/* Warm and cool glows give the flat card some depth after downscaling. */}
        <div
          style={{
            position: "absolute",
            top: -220,
            right: -140,
            width: 620,
            height: 620,
            display: "flex",
            borderRadius: 620,
            backgroundImage:
              "linear-gradient(180deg, rgba(251,146,60,0.34) 0%, rgba(251,146,60,0) 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: -280,
            left: -180,
            width: 680,
            height: 680,
            display: "flex",
            borderRadius: 680,
            backgroundImage:
              "linear-gradient(180deg, rgba(129,140,248,0.22) 0%, rgba(129,140,248,0) 100%)",
          }}
        />

        <div
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            display: "flex",
            padding: "72px",
          }}
        >
          <div
            style={{
              display: "flex",
              width: "100%",
              height: "100%",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div
              style={{
                display: "flex",
                width: "100%",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div
                  style={{
                    display: "flex",
                    width: 14,
                    height: 14,
                    borderRadius: 14,
                    background: "#fb923c",
                  }}
                />
                <div
                  style={{
                    display: "flex",
                    fontSize: 24,
                    fontWeight: 700,
                    letterSpacing: 4,
                    color: "#fb923c",
                  }}
                >
                  RISHABH TRIPATHI
                </div>
              </div>
              <div style={{ display: "flex", fontSize: 22, color: "#a1a1aa" }}>
                www.rishabhx29.me
              </div>
            </div>

            <div
              style={{
                display: "flex",
                width: "100%",
                alignItems: "center",
                gap: 56,
              }}
            >
              <div style={{ display: "flex", flex: 1, flexDirection: "column", gap: 22 }}>
                <div
                  style={{
                    display: "flex",
                    fontSize: 80,
                    fontWeight: 800,
                    letterSpacing: -3,
                    lineHeight: 1.05,
                  }}
                >
                  Rishabh Tripathi
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 2,
                    fontSize: 34,
                    color: "#e4e4e7",
                    lineHeight: 1.25,
                  }}
                >
                  <div style={{ display: "flex" }}>Full-stack engineer</div>
                  <div style={{ display: "flex" }}>Open-source contributor</div>
                </div>
                <div style={{ display: "flex", fontSize: 24, color: "#a1a1aa" }}>
                  20 · Pune, India
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  width: 210,
                  height: 210,
                  borderRadius: 42,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundImage: "linear-gradient(145deg, #fb923c, #ea580c)",
                  color: "#0b0b0d",
                  fontSize: 96,
                  fontWeight: 800,
                  letterSpacing: -6,
                }}
              >
                RT
              </div>
            </div>

            <div style={{ display: "flex", width: "100%", flexDirection: "column", gap: 18 }}>
              <div style={{ display: "flex", width: "100%", height: 1, background: "#3f3f46" }} />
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
                        border: "1px solid #3f3f46",
                        fontSize: 22,
                        color: "#d4d4d8",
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
        </div>
      </div>
    ),
    size,
  );
}
