import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#16324a",
          color: "#f4f8fb",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 15,
          fontWeight: 700,
          borderLeft: "6px solid #1d4f91",
        }}
      >
        Pr
      </div>
    ),
    { ...size },
  );
}
