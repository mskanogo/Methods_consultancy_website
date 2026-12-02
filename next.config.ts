import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Set BUILD_STANDALONE=1 to produce a self-contained server in
  // .next/standalone (used for cPanel / Node hosting). Vercel builds without it.
  output: process.env.BUILD_STANDALONE === "1" ? "standalone" : undefined,
};

export default nextConfig;
