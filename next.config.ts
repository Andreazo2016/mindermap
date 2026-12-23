import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Gera .next/standalone (servidor Node enxuto) para a imagem Docker.
  output: "standalone",
};

export default nextConfig;
