import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { SlideOverCart } from "@/components/SlideOverCart";
import { YolkStoreProvider } from "@/components/YolkStoreProvider";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  weight: ["400", "500", "600", "700"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Yolk — Premium Custom Jersey & Sportswear Studio",
  description:
    "Platform e-commerce jersey custom & ready stock berestetika editorial. Unggah sketsa desain langsung di web, review mockup, dan bayar otomatis via QRIS atau Virtual Account.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className={`${spaceGrotesk.variable} ${inter.variable}`}>
      <body className="flex min-h-screen flex-col bg-canvas font-sans text-ink antialiased">
        <YolkStoreProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <SlideOverCart />
        </YolkStoreProvider>
      </body>
    </html>
  );
}
