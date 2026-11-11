import { ImageResponse } from "next/og";

export const size = {
  width: 192,
  height: 192,
};
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "baseline",
          justifyContent: "center",
          paddingTop: 34,
          background: "#0a0a0b",
          borderRadius: 42,
          border: "4px solid #26262b",
          color: "#f2f2ee",
          fontSize: 108,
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

