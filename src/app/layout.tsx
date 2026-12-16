import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "LS Perfumes — Elegância em cada essência | Angola",
    template: "%s | LS Perfumes",
  },
  description:
    "Perfumaria premium em Angola. Descubra fragrâncias originais masculinas, femininas e unissexo com entrega em Luanda e províncias. Compra simples e rápida pelo WhatsApp.",
  keywords: [
    "LS Perfumes",
    "perfumes Angola",
    "perfumaria Luanda",
    "perfumes originais",
    "Dior",
    "Chanel",
    "Paco Rabanne",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-AO"
      className={`${cormorant.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F8F5EC] text-[#0B0B0B] selection:bg-[#D4AF37]/30 selection:text-[#0B0B0B]">
        {children}
      </body>
    </html>
  );
}
