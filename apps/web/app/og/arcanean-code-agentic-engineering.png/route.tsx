/*
 * eslint-disable no-restricted-syntax -- Satori renders this card outside the
 * DOM and resolves no CSS custom properties, so `var(--arc-*)` throws at
 * render time. The parchment/aqua pair here is not part of the design-system
 * token set, so literals are the only faithful option (same tradeoff as
 * app/global-error.tsx). Keep these values in sync with the article brand.
 */
import { ImageResponse } from "next/og";

export const dynamic = "force-static";

export function GET() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
        padding: "52px 60px",
        color: "#f3ede0",
        background: "linear-gradient(105deg, #09090b 38%, #102a30 100%)",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          borderBottom: "2px solid #526366",
          paddingBottom: 19,
          fontSize: 23,
        }}
      >
        <span>Arcanea</span>
        <span>Technology</span>
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontSize: 80,
            lineHeight: 1.05,
            fontWeight: 700,
            letterSpacing: "-4px",
          }}
        >
          <span>The Arcanean Code</span>
          <span>of Agentic</span>
          <span>Engineering</span>
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            borderLeft: "1px solid #526366",
            paddingLeft: 42,
            color: "#a6e5e7",
          }}
        >
          <span
            style={{ fontSize: 148, lineHeight: 1, letterSpacing: "-10px" }}
          >
            10
          </span>
          <span style={{ marginTop: 12, fontSize: 27 }}>principles</span>
        </div>
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          borderTop: "2px solid #526366",
          paddingTop: 19,
          fontSize: 23,
        }}
      >
        <span>FrankX</span>
        <span>29 March 2026</span>
      </div>
    </div>,
    { width: 1200, height: 630 },
  );
}
