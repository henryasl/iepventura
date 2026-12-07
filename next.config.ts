import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

/**
 * Cabeceras de seguridad. La CSP es deliberadamente conservadora:
 * - Next.js inyecta scripts inline para la hidratación.
 * - Supabase se consulta desde el navegador (auth) y desde el servidor.
 * - Los iframes permitidos son YouTube (privacidad mejorada) y Drive /preview.
 */
const securityHeaders = [
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https:",
      "font-src 'self' data:",
      "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://api.groq.com",
      "frame-src https://www.youtube-nocookie.com https://drive.google.com",
      "media-src 'self'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
    ].join("; "),
  },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "X-DNS-Prefetch-Control", value: "on" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: {
    // El sandbox local bloquea child_process.fork; los workers por hilo sí funcionan.
    // En Vercel se usa el proceso estándar; en Windows local, hilos para el sandbox.
    workerThreads: !process.env.VERCEL,
    // Permite subir la imagen de Nosotros (máx. 5 MB en el bucket) por Server Action.
    serverActions: { bodySizeLimit: "5mb" },
  },
  typescript: {
    // El script "prebuild" ejecuta "npm run typecheck" antes de compilar. Así el
    // build no depende del proceso hijo de Next, que algunos sandboxes bloquean.
    ignoreBuildErrors: true,
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" },
    ],
  },
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

export default nextConfig;