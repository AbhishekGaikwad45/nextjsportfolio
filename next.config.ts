import type { NextConfig } from "next";

const FLASK_API_URL =
  process.env.FLASK_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://127.0.0.1:5000";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "127.0.0.1",
        port: "5000",
        pathname: "/static/**",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "5000",
        pathname: "/static/**",
      },
      {
        protocol: "https",
        hostname: "engineerspace.onrender.com",
        pathname: "/static/**",
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${FLASK_API_URL}/api/:path*`,
      },
      {
        source: "/static/uploads/:path*",
        destination: `${FLASK_API_URL}/static/uploads/:path*`,
      },
    ];
  },
};

export default nextConfig;
