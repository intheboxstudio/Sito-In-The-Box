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
/* Satori resolves no oklch(), so the Officina tokens are carried here as the
 * sRGB values they compute to. Change a token in tokens.css, change it here. */
const PALETTE = {
  paper: "#020f0f",
  paper2: "#061a1a",
  ink: "#eff7f6",
  ink2: "#bfcac9",
  muted: "#889595",
  rule: "#1f3535",
  accent: "#b1ea57",
  accentInk: "#0b1b00",
} as const;

function truncate(text: string, maxLength: number): string {
  return text.length > maxLength ? `${text.slice(0, maxLength - 1)}…` : text;
}

export async function buildBrandOgImage(options?: { title?: string }) {
  const logoData = await readFile(join(process.cwd(), "public/logo-bianco.png"));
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
          /* Satori flattens a fragment into the parent's flex line, so the
             lockup and its line need a real column of their own. */
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
            }}
          >
            {/* logo-bianco.png is a full lockup (icon + "IN THE BOX STUDIO"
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
          </div>
        )}
      </div>
    ),
    { ...OG_IMAGE_SIZE }
  );
}
