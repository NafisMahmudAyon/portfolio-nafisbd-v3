import { ImageResponse } from "next/og";
import { projects, site } from "@/data/content";

export const alt = `Projects — ${site.name}`;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function ProjectsOpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 76px",
          background: "#0a0a0b",
          color: "#f2f2ee",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 22,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: "#9b9ba4",
          }}
        >
          <div style={{ display: "flex", alignItems: "center" }}>
            <span style={{ color: "#f2f2ee", fontWeight: 600 }}>NAFISBD</span>
            <span style={{ color: "#c6f432", fontWeight: 700 }}>.</span>
          </div>
          <span style={{ color: "#c6f432", fontWeight: 600 }}>{"// SELECTED WORKS"}</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
              fontSize: 18,
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              color: "#9b9ba4",
            }}
          >
            <div style={{ display: "flex", width: 44, height: 2, background: "#c6f432" }} />
            <span>Featured Case Studies &amp; Apps</span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              fontSize: 84,
              fontWeight: 600,
              lineHeight: 1,
              letterSpacing: "-0.04em",
            }}
          >
            <span>{projects.title}</span>
            <span style={{ color: "#c6f432" }}>.</span>
          </div>

          <div
            style={{
              display: "flex",
              maxWidth: 920,
              fontSize: 24,
              lineHeight: 1.45,
              color: "#9b9ba4",
            }}
          >
            Explore live production web apps, Gutenberg block systems, and full-stack software built by Nafis Mahmud Ayon.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid #26262b",
            paddingTop: 24,
            fontSize: 18,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "#9b9ba4",
          }}
        >
          <span>React · Next.js · TypeScript · WordPress</span>
          <span>10+ Production Builds</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
