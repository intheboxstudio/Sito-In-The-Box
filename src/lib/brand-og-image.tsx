import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const OG_IMAGE_ALT = "IN THE BOX STUDIO";
export const OG_IMAGE_SIZE = { width: 1200, height: 630 };
export const OG_IMAGE_CONTENT_TYPE = "image/png";

/**
 * Satori renders these images outside the browser, so it cannot read the CSS
 * custom properties or resolve oklch(). These are the same Refract tokens
 * converted once to sRGB: paper, ink, ink-2, muted, rule and the accent.
 */
const PALETTE = {
  paper: "#faf9f5",
  ink: "#0e1f2c",
  ink2: "#2e3f4f",
  muted: "#576570",
  rule: "#d7dde1",
  accent: "#006c9c",
} as const;

function truncate(text: string, maxLength: number): string {
  return text.length > maxLength ? `${text.slice(0, maxLength - 1)}…` : text;
}

export async function buildBrandOgImage(options?: { title?: string }) {
  const logoData = await readFile(join(process.cwd(), "public/logo-nero.png"));
  const logoSrc = `data:image/png;base64,${logoData.toString("base64")}`;
  const title = options?.title;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: 72,
          backgroundColor: PALETTE.paper,
          borderBottom: `12px solid ${PALETTE.accent}`,
        }}
      >
        {title ? (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logoSrc} width={76} height={76} alt="" style={{ marginBottom: 40 }} />
            <div
              style={{
                display: "flex",
                fontSize: 54,
                fontWeight: 600,
                lineHeight: 1.18,
                letterSpacing: "-0.03em",
                color: PALETTE.ink,
              }}
            >
              {truncate(title, 100)}
            </div>
            <div
              style={{
                display: "flex",
                marginTop: 32,
                fontSize: 25,
                color: PALETTE.muted,
              }}
            >
              Blog di IN THE BOX STUDIO
            </div>
          </div>
        ) : (
          <>
            {/* logo-nero.png is a full lockup (icon + "IN THE BOX STUDIO"
                wordmark baked in), so it's shown large on its own rather than
                paired with a second, redundant text rendering. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logoSrc} width={400} height={400} alt="" />
            <div
              style={{
                display: "flex",
                marginTop: 8,
                fontSize: 31,
                color: PALETTE.ink2,
                borderTop: `1px solid ${PALETTE.rule}`,
                paddingTop: 28,
              }}
            >
              Agenti AI, automazioni e chatbot su misura
            </div>
          </>
        )}
      </div>
    ),
    { ...OG_IMAGE_SIZE }
  );
}
