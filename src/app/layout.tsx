import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TELEGÜN",
  description: "Nostaljik Teletext deneyimi - Haberler, Spor, Melodiler ve daha fazlası",
  keywords: ["teletext", "nostalji", "90lar", "haberler", "spor", "telegun"],
  icons: {
    icon: "/favicon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  viewportFit: "cover",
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
      <body>{children}</body>
    </html>
  );
}
