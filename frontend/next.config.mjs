/** @type {import('next').NextConfig} */
const nextConfig = {
  // ponytail: static export for HF single-container deploy
  output: process.env.HF_BUILD === "1" ? "export" : undefined,
  images: { unoptimized: true },
  async rewrites() {
    if (process.env.HF_BUILD === "1") return [];
    const raw = (process.env.BACKEND_URL || "").trim();
    const hasProtocol = raw.startsWith("http://") || raw.startsWith("https://");
    const backend = hasProtocol ? raw.replace(/\/+$/, "") : "";
    if (!backend) return [];
    return [
      {
        source: "/api/:path*",
        destination: `${backend}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
