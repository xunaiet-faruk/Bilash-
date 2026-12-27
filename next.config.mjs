/** @type {import('next').NextConfig} */
const backend = (process.env.BACKEND_URL || "http://127.0.0.1:8080").replace(/\/$/, "");
const imageHosts = (process.env.NEXT_PUBLIC_IMAGE_HOSTS || "images.unsplash.com").split(",").map((h) => h.trim()).filter(Boolean);

const nextConfig = {
  poweredByHeader: false,
  images: { remotePatterns: imageHosts.map((hostname) => ({ protocol: "https", hostname })) },
  // The browser only ever talks to this site, so the sign-in cookie stays first-party.
  async rewrites() {
    return [
      { source: "/api/v1/:path*", destination: `${backend}/api/v1/:path*` },
      { source: "/uploads/:path*", destination: `${backend}/uploads/:path*` },
    ];
  },
  async redirects() {
    return [
      { source: "/category/product/:slug", destination: "/product/:slug", permanent: true },
      { source: "/admin", destination: "/admin/dashboard", permanent: false },
      { source: "/vendor", destination: "/vendor/dashboard", permanent: false },
      { source: "/admin/dashboard/allproducts", destination: "/admin/dashboard/products", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: "base-uri 'self'; object-src 'none'; frame-ancestors 'none'" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
        ],
      },
    ];
  },
};

export default nextConfig;
