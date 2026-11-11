import type { NextConfig } from "next";

const r2CdnHostname = (() => {
  const raw = process.env.NEXT_PUBLIC_CLOUDFLARE_CDN_URL;
  if (!raw) return null;
  try {
    return new URL(raw).hostname;
  } catch {
    return null;
  }
})();

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    // All portfolio & project images are now local in /public/images (P1-05).
    // Remote patterns retained strictly for blog cover images hosted on Cloudflare R2 / Unsplash.
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "*.r2.dev" },
      { protocol: "https", hostname: "pub-7f5c464716064fe68f07aa031dae3672.r2.dev" },
      { protocol: "https", hostname: "*.nafisbd.com" },
      ...(r2CdnHostname ? [{ protocol: "https" as const, hostname: r2CdnHostname }] : []),
    ],
    formats: ["image/avif", "image/webp"],
  },
  async redirects() {
    return [
      {
        source: "/privacy",
        destination: "/privacy-policy",
        permanent: true,
      },
      {
        source: "/terms-of-service",
        destination: "/terms",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
