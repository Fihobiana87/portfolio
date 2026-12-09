import { ImageResponse } from "next/og";
import { identity, type Lang } from "./content";

export const ogSize = { width: 1200, height: 630 };

/** Social sharing card — a lit planet limb, the name, the role. */
export function renderOgImage(lang: Lang) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "#080811",
          color: "#F5F3FF",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: -260,
            top: 40,
            width: 820,
            height: 820,
            borderRadius: 9999,
            background: "radial-gradient(circle at 30% 32%, #3a1f78 0%, #24104F 34%, #0c0a1c 62%, #080811 75%)",
            boxShadow: "-30px -20px 90px rgba(196,181,253,0.35)",
            display: "flex",
          }}
        />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "72px 80px", width: "100%" }}>
          <div style={{ display: "flex", fontSize: 22, letterSpacing: 6, textTransform: "uppercase", color: "#C4B5FD" }}>
            {identity.disciplines[lang]}
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 104, lineHeight: 1, letterSpacing: -3, display: "flex" }}>{identity.firstName}</div>
            <div style={{ fontSize: 104, lineHeight: 1, letterSpacing: -3, display: "flex", color: "#C4B5FD" }}>{identity.lastName}</div>
            <div style={{ fontSize: 34, marginTop: 28, color: "#cfd6e4", display: "flex" }}>{identity.role[lang]}</div>
          </div>
          <div style={{ display: "flex", fontSize: 22, color: "#7C8DAA" }}>fihobiana.is-a.dev · {identity.location}</div>
        </div>
      </div>
    ),
    ogSize,
  );
}
