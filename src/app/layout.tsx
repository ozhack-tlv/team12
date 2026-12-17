import type { Metadata } from "next";
import "./globals.css";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { GameToasts } from "@/components/GameToasts";

export const metadata: Metadata = {
  title: "Before18 – הכסף שלך. העתיד שלך.",
  description: "חינוך פיננסי לבני נוער: בנק, עבודה ראשונה, חיסכון והשקעות, בשיעורים קצרים ובחינם.",
  openGraph: { title: "Before18", description: "Your future starts Before18.", locale: "he_IL", type: "website" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="he" dir="rtl" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <Nav />
        <div className="flex-1">{children}</div>
        <Footer />
        <GameToasts />
      </body>
    </html>
  );
}
