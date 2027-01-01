import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keeps "next dev" from writing an AGENTS.md into the repository.
  agentRules: false,
  experimental: { agentUpgrade: false },
  // The default corner belongs to the buttons on the cabinet.
  devIndicators: { position: "bottom-right" },
  async redirects() {
    return [{ source: "/", destination: "/100", permanent: false }];
  },
};

export default nextConfig;