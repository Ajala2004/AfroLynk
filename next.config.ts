 import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    // 🚀 Skip ESLint checks during production build (Render)
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
