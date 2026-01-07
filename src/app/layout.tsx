import type { Metadata } from "next";
import { Press_Start_2P } from "next/font/google";
import "./globals.css";

const pixelFont = Press_Start_2P({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-teletext",
});

export const metadata: Metadata = {
  title: "TELEGÜN",
  description: "Nostaljik Teletext deneyimi - Haberler, Spor, Melodiler ve daha fazlası",
  keywords: ["teletext", "nostalji", "90lar", "haberler", "spor", "telegun"],
  icons: {
    icon: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <head>
        <script
          defer
          data-domain="teletext.emre.zip"
          src="https://analytics.scrumly.tools/js/script.hash.outbound-links.js"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.plausible = window.plausible || function() { (window.plausible.q = window.plausible.q || []).push(arguments) }`,
          }}
        />
      </head>
      <body className={pixelFont.variable}>{children}</body>
    </html>
  );
}
