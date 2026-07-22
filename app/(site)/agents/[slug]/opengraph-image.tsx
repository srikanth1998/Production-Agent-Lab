import { ImageResponse } from "next/og";
import { siteConfig } from "@/lib/config";
import { SAMPLE_AGENTS } from "@/lib/data/sample-agents";

export const alt = "Production Agent Lab agent";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Statically generate the OG image for each known agent so Next emits a stable,
// hashed image URL into the page metadata (matching the page's static params).
export function generateStaticParams() {
  return SAMPLE_AGENTS.filter((a) => a.published).map((a) => ({
    slug: a.slug,
  }));
}

export default async function AgentOpengraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  // Read from the static registry to avoid request-scoped data access in the
  // image route; falls back to a generic title for DB-only agents.
  const agent = SAMPLE_AGENTS.find((a) => a.slug === slug);
  const name = agent?.name ?? "AI Agent";
  const description =
    agent?.shortDescription ??
    "An interactive, production-focused AI agent on Production Agent Lab.";
  const category = agent?.category ?? "Production Agent Lab";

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
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: 14,
                background: "#3b82f6",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  width: 22,
                  height: 22,
                  background: "#ffffff",
                  transform: "rotate(45deg)",
                  borderRadius: 4,
                }}
              />
            </div>
            <div style={{ fontSize: 26, fontWeight: 600 }}>
              {siteConfig.name}
            </div>
          </div>
          <div
            style={{
              fontSize: 24,
              color: "#93c5fd",
              border: "1px solid #1e3a5f",
              borderRadius: 999,
              padding: "8px 20px",
            }}
          >
            {category}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div
            style={{
              fontSize: 68,
              fontWeight: 700,
              lineHeight: 1.05,
              maxWidth: 1000,
              letterSpacing: -1,
            }}
          >
            {name}
          </div>
          <div
            style={{
              fontSize: 30,
              color: "#cbd5e1",
              maxWidth: 980,
              lineHeight: 1.35,
            }}
          >
            {description}
          </div>
        </div>

        <div style={{ display: "flex", fontSize: 24, color: "#64748b" }}>
          {`Try it live on ${siteConfig.url.replace(/^https?:\/\//, "")}`}
        </div>
      </div>
    ),
    { ...size },
  );
}
