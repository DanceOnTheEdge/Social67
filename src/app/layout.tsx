import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";

import "./globals.css";

// Same font as before. next/font serves it from our own site, so visitors' browsers no
// longer contact Google Fonts.
const poppins = Poppins({ subsets: ["latin"], weight: ["400", "600", "700"], display: "swap" });

const description =
  "Salsa and bachata every Wednesday at The Press Club in Midtown Sacramento. Lesson at 7:30 PM, social 8:30 to 11:30 PM. $12, lesson included.";

export const metadata: Metadata = {
  metadataBase: new URL("https://social67.com"),
  title: "Social 67 | Salsa & bachata every Wednesday in Sacramento",
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "https://social67.com/",
    title: "Social 67 | Salsa & bachata every Wednesday",
    description:
      "Every Wednesday at The Press Club in Midtown Sacramento. Lesson 7:30 PM, social 8:30 to 11:30 PM. $12, lesson included.",
    images: [
      "https://res.cloudinary.com/dgwt1fgpw/video/upload/so_8,w_1200,h_630,c_fill,q_auto/v1753906902/Social67video_jscdrc.jpg",
    ],
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className={poppins.className}>{children}</body>
    </html>
  );
}
