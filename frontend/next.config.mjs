/** @type {import('next').NextConfig} */
const nextConfig = {
  // ponytail: static export for HF single-container deploy
  output: process.env.HF_BUILD === "1" ? "export" : undefined,
  images: { unoptimized: true },
  async rewrites() {
    if (process.env.HF_BUILD === "1") return [];
    return [
      {
        source: "/api/:path*",
        destination: `${process.env.BACKEND_URL || "http://localhost:8000"}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
