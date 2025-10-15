import type { Metadata } from "next";
import 'modern-normalize/modern-normalize.css';

import "./globals.css";

const MATERIAL_ICONS = [
  "arrows_outward",
  "drag_handle",
  "close"
].sort()

export const metadata: Metadata = {
  title: "Seinen Cooperativa de Software",
  description: "Somos una cooperativa comprometida a fomentar el desarrollo de software de calidad, la innovación tecnológica y la sostenibilidad.",
  keywords: ["software", "desarrollo", "cooperativa", "tecnología", "innovación"],
  authors: [{ name: "Seinen Cooperativa de Software" }],
  creator: "Seinen Cooperativa de Software",
  publisher: "Seinen Cooperativa de Software",
  robots: "index, follow",
  openGraph: {
    title: "Seinen Cooperativa de Software",
    description: "Desarrollo de software innovador y sostenible",
    type: "website",
    locale: "es_ES",
  },
  twitter: {
    card: "summary_large_image",
    title: "Seinen Cooperativa de Software",
    description: "Desarrollo de software innovador y sostenible",
  },
  viewport: "width=device-width, initial-scale=1",
  themeColor: "#3b82f6",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <head>
        <meta name="format-detection" content="telephone=no" />
        <meta name="msapplication-TileColor" content="#3b82f6" />
        <meta name="msapplication-config" content="/browserconfig.xml" />
        <link rel="icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/site.webmanifest" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Caveat+Brush&family=Caveat:wght@400..700&family=Great+Vibes&family=Mansalva&family=Niconne&family=Schoolbell&family=Shadows+Into+Light+Two&family=Walter+Turncoat&display=swap" rel="stylesheet"></link>
        <link rel="stylesheet" href={`https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&icon_names=${MATERIAL_ICONS.join(',')}`} />
      </head>
      <body className="antialiased mansalva-regular">
        {children}
      </body>
    </html>
  );
}
