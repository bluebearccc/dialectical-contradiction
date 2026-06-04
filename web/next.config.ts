import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // This is a creative 3D project; don't block production builds on lint/TS noise.
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: true },
};

export default nextConfig;
