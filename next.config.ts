import type { NextConfig } from "next";

// GitHub Pages (user/org site, base = /): full static export.
// trailingSlash: true so /blog/ and /blog/<post>/ keep their existing
// canonical URLs byte-identical to the current Vite build.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  reactStrictMode: true,
  images: { unoptimized: true },
};

export default nextConfig;
