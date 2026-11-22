import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // `next upgrade --agent` solo detecta Codex/Claude, no OpenCode: el upgrade se hace manualmente.
    // Esto silencia los recordatorios de next dev/build, pero también desactiva avisos de seguridad.
    agentUpgrade: false,
  },
};

export default nextConfig;
