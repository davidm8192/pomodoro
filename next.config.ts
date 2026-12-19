import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // No server code: hostable anywhere for free, and reusable inside a desktop app.
  output: "export",
  // Pixel art must never be resampled.
  images: { unoptimized: true },
  // A second local address with its own saved data, handy for testing.
  allowedDevOrigins: ["127.0.0.1"],
};

export default nextConfig;
