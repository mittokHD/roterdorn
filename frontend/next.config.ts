import type { NextConfig } from "next";

// Parse the Strapi URL to extract protocol, hostname, and port for image remotePatterns
const strapiUrl = new URL(process.env.NEXT_PUBLIC_STRAPI_URL || "http://localhost:1337");

const isDev = process.env.NODE_ENV === "development";

// Nonces would force every page to render per request and disable ISR, so inline scripts
// stay allowed. The policy still blocks foreign scripts, frames, form targets and connections.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  // CMS texts may embed images from other sites.
  "img-src 'self' data: blob: https:",
  "font-src 'self'",
  `connect-src 'self'${isDev ? " ws:" : ""}`,
  "frame-src https://www.youtube-nocookie.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: strapiUrl.protocol.replace(":", "") as "http" | "https",
        hostname: strapiUrl.hostname,
        port: strapiUrl.port,
        pathname: "/uploads/**",
      },
      {
        // Internal Docker hostname for server-side image optimization
        protocol: "http",
        hostname: "strapi",
        port: "1337",
        pathname: "/uploads/**",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Browsers ignore this over plain HTTP.
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
        ],
      },
      {
        // Uploads keep the stricter policy that Strapi sends.
        source: "/((?!uploads/).*)",
        headers: [{ key: "Content-Security-Policy", value: contentSecurityPolicy }],
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/uploads/:path*",
        destination: `${process.env.STRAPI_INTERNAL_URL || strapiUrl.origin}/uploads/:path*`,
      },
    ];
  },
  async redirects() {
    const adminUrl = `${process.env.NEXT_PUBLIC_STRAPI_URL || "http://localhost:1337"}/admin/auth/login`;
    return [
      {
        source: "/strapi-admin",
        destination: adminUrl,
        permanent: false,
      },
      {
        source: "/wp-admin",
        destination: adminUrl,
        permanent: false,
      },
      {
        source: "/events",
        destination: "/event",
        permanent: true,
      },
      {
        source: "/veranstaltung",
        destination: "/event?genre=Veranstaltungen",
        permanent: true,
      },
      {
        source: "/veranstaltung/:slug*",
        destination: "/event/:slug*",
        permanent: true,
      },
      {
        source: "/veranstaltungen",
        destination: "/event?genre=Veranstaltungen",
        permanent: true,
      },
      {
        source: "/veranstaltungen/:slug*",
        destination: "/event/:slug*",
        permanent: true,
      },
      {
        source: "/konzert",
        destination: "/event?genre=Konzert",
        permanent: true,
      },
      {
        source: "/konzert/:slug*",
        destination: "/event/:slug*",
        permanent: true,
      },
      {
        source: "/lesung",
        destination: "/event?genre=Lesung",
        permanent: true,
      },
      {
        source: "/lesung/:slug*",
        destination: "/event/:slug*",
        permanent: true,
      },
      {
        source: "/theater",
        destination: "/event?genre=Theater",
        permanent: true,
      },
      {
        source: "/theater/:slug*",
        destination: "/event/:slug*",
        permanent: true,
      },
      {
        source: "/news",
        destination: "/neuigkeiten",
        permanent: true,
      },
      {
        source: "/category/news",
        destination: "/neuigkeiten",
        permanent: true,
      },
      {
        source: "/category/artikel",
        destination: "/artikel",
        permanent: true,
      },
      {
        source: "/category/interview",
        destination: "/interview",
        permanent: true,
      },
      {
        source: "/impressum/datenschutz",
        destination: "/datenschutz",
        permanent: true,
      },
      {
        source: "/impressung",
        destination: "/impressum",
        permanent: true,
      },
      {
        source: "/impressung/datenschutz",
        destination: "/datenschutz",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
