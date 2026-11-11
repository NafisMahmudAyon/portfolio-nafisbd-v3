import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "baseline",
          justifyContent: "center",
          paddingTop: 32,
          background: "#0a0a0b",
          color: "#f2f2ee",
          fontSize: 102,
          fontWeight: 700,
          letterSpacing: "-0.06em",
        }}
      >
        <span>N</span>
        <span style={{ color: "#c6f432" }}>.</span>
      </div>
    ),
    { ...size },
  );
}

