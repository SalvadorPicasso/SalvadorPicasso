import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { SlideOverCart } from "@/components/SlideOverCart";
import { YolkStoreProvider } from "@/components/YolkStoreProvider";
import "./globals.css";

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
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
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
