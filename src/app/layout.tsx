import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Ysabeau } from "next/font/google";
import { brand } from "@/config/brand";
import "./globals.css";

const ysabeau = Ysabeau({ variable: "--font-ysabeau", subsets: ["latin", "latin-ext"] });
const hanken = Hanken_Grotesk({ variable: "--font-hanken", subsets: ["latin", "latin-ext"] });

export const metadata: Metadata = {
  title: { default: `${brand.name}: ${brand.philosophy}`, template: `%s · ${brand.name}` },
  description: brand.description,
  // A prototype for review. Remove when the product launches.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#0b1d26", viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${ysabeau.variable} ${hanken.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
