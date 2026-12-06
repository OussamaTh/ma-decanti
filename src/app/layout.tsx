import type { Metadata } from "next";
import { Bodoni_Moda, Manrope } from "next/font/google";
import "./globals.css";

const display = Bodoni_Moda({ subsets: ["latin"], variable: "--font-display", style: ["normal", "italic"] });
const sans = Manrope({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "My Decanti — Décants de parfums en 5 ml et 10 ml",
  description:
    "My Decanti propose des décants de parfums inspirés des grandes fragrances, en flacons de 5 ml et 10 ml. Essayez avant d'investir, à prix doux. Prix en MAD.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${display.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
