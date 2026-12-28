import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Ysabeau } from "next/font/google";
import { brand } from "@/config/brand";
import { LocaleProvider } from "@/i18n/client";
import { MESSAGES } from "@/i18n/messages";
import { getLocale, getMessages } from "@/i18n/server";
import "./globals.css";

const ysabeau = Ysabeau({ variable: "--font-ysabeau", subsets: ["latin", "latin-ext"] });
const hanken = Hanken_Grotesk({ variable: "--font-hanken", subsets: ["latin", "latin-ext"] });

export async function generateMetadata(): Promise<Metadata> {
  const m = await getMessages();
  return {
    title: { default: `${brand.name}: ${m.promise.join(" ")}`, template: `%s · ${brand.name}` },
    description: m.description,
    // A prototype for review. Remove when the product launches.
    robots: { index: false, follow: false },
  };
}

export const viewport: Viewport = { themeColor: "#0b1d26", viewportFit: "cover" };

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const locale = await getLocale();
  return (
    <html lang={locale} className={`${ysabeau.variable} ${hanken.variable} antialiased`}>
      <body>
        <LocaleProvider locale={locale} m={MESSAGES[locale]}>
          {children}
        </LocaleProvider>
      </body>
    </html>
  );
}
