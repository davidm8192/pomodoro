import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // No server code: hostable anywhere for free, and reusable inside a desktop app.
  output: "export",
  // Pixel art must never be resampled.
  images: { unoptimized: true },
};

export default nextConfig;
