import { ImageResponse } from "next/og";
import { siteConfig } from "@/lib/config";

export const alt = `${siteConfig.name} — ${siteConfig.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(135deg, #0b1220 0%, #111c33 100%)",
          padding: "72px",
          color: "#f8fafc",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 16,
              background: "#3b82f6",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                width: 26,
                height: 26,
                background: "#ffffff",
                transform: "rotate(45deg)",
                borderRadius: 4,
              }}
            />
          </div>
          <div style={{ fontSize: 30, fontWeight: 600 }}>{siteConfig.name}</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div
            style={{
              fontSize: 62,
              fontWeight: 700,
              lineHeight: 1.1,
              maxWidth: 900,
              letterSpacing: -1,
            }}
          >
            Production-Ready AI Agents for Real-World Engineering
          </div>
          <div style={{ fontSize: 30, color: "#93c5fd", maxWidth: 860 }}>
            Cloud • Data • Security • APIs • RAG • Observability • Agentic systems
          </div>
        </div>

        <div style={{ display: "flex", gap: 12 }}>
          {["#60a5fa", "#34d399", "#fbbf24"].map((c) => (
            <div
              key={c}
              style={{ width: 44, height: 8, borderRadius: 4, background: c }}
            />
          ))}
        </div>
      </div>
    ),
    { ...size },
  );
}
