import type { Metadata } from "next";
import "./globals.css";
import "./interactive-model.css";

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
  return <html lang="en"><body>{children}</body></html>;
}
