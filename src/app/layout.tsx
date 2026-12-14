import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";

import { SITE_URL } from "@/lib/site";

import { Analytics } from "./analytics";

import "./globals.css";

// Same font as before. next/font serves it from our own site, so visitors' browsers no
// longer contact Google Fonts.
const poppins = Poppins({ subsets: ["latin"], weight: ["400", "600", "700"], display: "swap" });

const description =
  "Salsa and bachata every Wednesday at The Press Club in Midtown Sacramento. Lesson at 7:30 PM, social 8:30 to 11:30 PM. $12, lesson included.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Social 67 | Salsa & bachata every Wednesday in Sacramento",
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Social 67",
    locale: "en_US",
    url: "/",
    title: "Social 67 | Salsa & bachata every Wednesday",
    description:
      "Every Wednesday at The Press Club in Midtown Sacramento. Lesson 7:30 PM, social 8:30 to 11:30 PM. $12, lesson included.",
    // The preview picture is src/app/opengraph-image.jpg (a frame of our own Social 67 video);
    // its description is opengraph-image.alt.txt. The tab icons are icon.png, apple-icon.png
    // and favicon.ico: resized copies of the Social 67 logo (decision 0002).
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#000000",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className={poppins.className}>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
