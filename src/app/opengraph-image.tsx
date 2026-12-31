import { ImageResponse } from "next/og";

export const alt = "Makomborero Alumni Platform — Different journeys. Shared roots.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#FFFFFF",
          padding: "72px",
          color: "#222222",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 28,
            fontWeight: 700,
            letterSpacing: 2,
            textTransform: "uppercase",
            color: "#435329",
          }}
        >
          Makomborero Alumni Platform
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              fontSize: 72,
              fontWeight: 800,
              lineHeight: 0.95,
              textTransform: "uppercase",
            }}
          >
            Different journeys. Shared roots.
          </div>
          <div style={{ fontSize: 30, color: "#5F635C", maxWidth: 860 }}>
            Built by alumni, for alumni. Take a short survey and help shape the
            upcoming platform.
          </div>
        </div>
        <div style={{ width: 120, height: 8, background: "#A8B83D" }} />
      </div>
    ),
    size,
  );
}
