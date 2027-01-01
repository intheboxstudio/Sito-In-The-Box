import type { NextConfig } from "next";

/**
 * The site served none of these. None is a ranking signal — Google has only
 * ever called HTTPS itself a lightweight one — but each closes a real hole:
 * framing, MIME sniffing, referrer leakage, scripts from anywhere.
 *
 * The policy allows inline script and style because Next.js hydration, the
 * JSON-LD blocks and Framer Motion all write them. Nonces would be stricter
 * and would need middleware on every request; this still refuses any script
 * from another origin, any framing, and any form posting off-site.
 *
 * No `preload` on HSTS: that one is a commitment to the browser vendors'
 * list and is slow to undo. `includeSubDomains` is what the audit asked for.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://images.pexels.com",
  "font-src 'self' data:",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  "upgrade-insecure-requests",
].join("; ");

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: "https", hostname: "images.pexels.com" }],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains",
          },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), payment=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
