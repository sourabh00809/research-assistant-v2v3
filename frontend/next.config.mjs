/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    const raw = (process.env.BACKEND_URL || "").trim();
    const hasProtocol = raw.startsWith("http://") || raw.startsWith("https://");
    const backend = hasProtocol ? raw.replace(/\/+$/, "") : "";
    // ponytail: never fail build on missing/invalid BACKEND_URL — Vercel logs redact it as [REDACTED]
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
