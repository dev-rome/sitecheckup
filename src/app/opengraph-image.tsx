import { ImageResponse } from "next/og";

/*
 * The picture shown when someone shares a SiteCheckup link. Made once at
 * build time. ImageResponse only takes inline styles in pixels, so the
 * colours below repeat our tokens (ink, trust, trust-on-ink, line-strong).
 */
export const alt =
  "SiteCheckup: See what your website is costing you. A free website check for local businesses.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const INK = "#0b1f3a";
const TRUST = "#1d4ed8";
const TRUST_ON_INK = "#93c5fd";
const LINE_STRONG = "#d0d5dd";

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 80,
        background: INK,
        color: "white",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <svg width="64" height="64" viewBox="0 0 32 32">
          <rect width="32" height="32" rx="8" fill={TRUST} />
          <path
            d="M9 21V13l7-5 7 5v8"
            fill="none"
            stroke="white"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M13 21v-5h6v5"
            fill="none"
            stroke="white"
            strokeWidth="2.2"
          />
        </svg>
        <span style={{ fontSize: 40 }}>SiteCheckup</span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            fontSize: 84,
            lineHeight: 1.1,
            letterSpacing: -2,
          }}
        >
          <span>See what your website is&nbsp;</span>
          <span style={{ color: TRUST_ON_INK }}>costing you.</span>
        </div>
        <span style={{ fontSize: 34, color: LINE_STRONG }}>
          A free website check for local businesses.
        </span>
      </div>
    </div>,
    size,
  );
}
