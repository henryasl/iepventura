import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Nunito, Poppins } from "next/font/google";
import "./globals.css";

const nunito = Nunito({
  subsets: ["latin"],
  variable: "--font-nunito",
  display: "swap",
  weight: ["400", "600", "700", "800"],
});

const poppins = Poppins({
  subsets: ["latin"],
  variable: "--font-poppins",
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "I.E.P. Ventura | Educación para el futuro",
    template: "%s | I.E.P. Ventura",
  },
  description:
    "Institución Educativa Privada Ventura, Inicial y Primaria en Cono Sur, Tacna. Aprendizaje basado en proyectos, STEAM y neuroeducación.",
  applicationName: "I.E.P. Ventura",
  category: "education",
  authors: [{ name: "I.E.P. Ventura" }],
  creator: "I.E.P. Ventura",
  publisher: "I.E.P. Ventura",
  keywords: ["colegio Ventura", "Tacna", "Inicial", "Primaria", "Cono Sur", "matrícula"],
  openGraph: {
    type: "website",
    locale: "es_PE",
    siteName: "I.E.P. Ventura",
    title: "I.E.P. Ventura | Educación para el futuro",
    description:
      "Inicial y Primaria en Cono Sur, Tacna. Una educación cercana, con proyectos, STEAM y acompañamiento a las familias.",
    url: siteUrl,
    images: [
      {
        url: "/portada.png",
        width: 1584,
        height: 672,
        alt: "Estudiantes de la I.E.P. Ventura",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "I.E.P. Ventura | Educación para el futuro",
    description:
      "Inicial y Primaria en Cono Sur, Tacna. Educación cercana, proyectos, STEAM y acompañamiento a las familias.",
    images: ["/portada.png"],
  },
  icons: { icon: "/logo_.png", apple: "/logo_.png" },
  robots: { index: true, follow: true },
  verification: process.env.GOOGLE_SITE_VERIFICATION?.trim()
    ? { google: process.env.GOOGLE_SITE_VERIFICATION.trim() }
    : undefined,
};

export const viewport: Viewport = {
  themeColor: "#442561",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es-PE" className={`${nunito.variable} ${poppins.variable}`}>
      <body className="min-h-dvh bg-ventura-bg font-sans text-slate-700 antialiased">
        {children}
      </body>
    </html>
  );
}