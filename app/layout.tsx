import type { Metadata } from "next";
import { Anton, Permanent_Marker, Shippori_Mincho, Space_Grotesk } from "next/font/google";
import "./globals.css";
import "./interactive-model.css";
import "./contact-footer.css";

const anton = Anton({ subsets: ["latin"], weight: "400", variable: "--font-anton", display: "swap", preload: false });
const permanentMarker = Permanent_Marker({ subsets: ["latin"], weight: "400", variable: "--font-permanent-marker", display: "swap", preload: false });
const shipporiMincho = Shippori_Mincho({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-shippori-mincho", display: "swap", preload: false });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], weight: ["400", "500", "700"], variable: "--font-space-grotesk", display: "swap", preload: false });

export const metadata: Metadata = {
  title: "Suhail — Java Full Stack & AI Automation",
  description: "S. Abdul Gafoor Suhail builds intelligent full-stack experiences with Java, React, and AI automation.",
  openGraph: {
    title: "Suhail — Java Full Stack & AI Automation",
    description: "Building at the edge of code and intelligence.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Suhail developer portfolio" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Suhail — Java Full Stack & AI Automation",
    description: "Building at the edge of code and intelligence.",
    images: ["/og.png"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${anton.variable} ${permanentMarker.variable} ${shipporiMincho.variable} ${spaceGrotesk.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
