import React from "react";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-zinc-800 bg-ink text-zinc-300">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white">
                <span className="h-3.5 w-3.5 rounded-full bg-yolk" />
              </span>
              <span className="font-hero text-2xl font-normal uppercase tracking-[0.04em] text-white">
                Yolk
              </span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-zinc-400">
              Studio custom jersey & perlengkapan olahraga editorial dari Indonesia.
              Dari sketsa kasar di kertas hingga produksi sublimasi HD untuk tim, komunitas,
              dan pemain satuan.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {["QRIS", "BCA VA", "Mandiri VA", "BNI VA", "BRI VA"].map((pay) => (
                <span
                  key={pay}
                  className="rounded-editorial border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-[11px] font-medium text-zinc-300"
                >
                  {pay}
                </span>
              ))}
            </div>
          </div>

          {/* Nav Columns */}
          <div className="md:col-span-2">
            <h3 className="font-display text-xs font-semibold uppercase tracking-widest text-white">
              Belanja
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/koleksi" className="hover:text-yolk">
                  Semua Koleksi
                </Link>
              </li>
              <li>
                <Link href="/koleksi?kategori=Futsal" className="hover:text-yolk">
                  Futsal
                </Link>
              </li>
              <li>
                <Link href="/koleksi?kategori=Sepak+Bola" className="hover:text-yolk">
                  Sepak Bola
                </Link>
              </li>
              <li>
                <Link href="/koleksi?kategori=Basket" className="hover:text-yolk">
                  Basket
                </Link>
              </li>
              <li>
                <Link href="/koleksi?kategori=Esport" className="hover:text-yolk">
                  Esport
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="font-display text-xs font-semibold uppercase tracking-widest text-white">
              Layanan
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/custom" className="hover:text-yolk">
                  Custom Jersey
                </Link>
              </li>
              <li>
                <Link href="/lacak" className="hover:text-yolk">
                  Lacak Pesanan
                </Link>
              </li>
              <li>
                <Link href="/pesanan?id=YLK-2026-002" className="hover:text-yolk">
                  Demo Review Desain
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-yolk">
                  Studio Admin
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-display text-xs font-semibold uppercase tracking-widest text-white">
              Ketentuan Custom
            </h3>
            <ul className="mt-4 space-y-2 text-sm text-zinc-400">
              <li>• DP 50% saat desain disetujui atau Lunas 100%</li>
              <li>• Gratis hingga 2× revisi mockup desain</li>
              <li>• Estimasi produksi tim: 7–10 hari kerja</li>
              <li>• Pengiriman seluruh Indonesia (JNE, J&T, SiCepat)</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-zinc-800 pt-8 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Yolk Sportswear Studio. Hak cipta dilindungi.</p>
          <p>Dirancang dengan estetika editorial · MVP Web Store</p>
        </div>
      </div>
    </footer>
  );
}
