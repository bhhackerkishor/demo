import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",           // Allows ALL HTTPS domains
      },
      {
        protocol: "http",
        hostname: "**",           // Allows ALL HTTP domains (optional)
      },
    ],
  },
};

export default nextConfig;