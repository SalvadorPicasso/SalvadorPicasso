import React from "react";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { SITE, buildWhatsAppUrl } from "@/lib/site";

export function Footer() {
  const waUrl = buildWhatsAppUrl(
    `Halo ${SITE.name}, saya tertarik untuk pesan jersey.`
  );

  return (
    <footer className="border-t border-zinc-800 bg-ink text-zinc-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center bg-white">
                <span className="font-hero text-base leading-none text-ink">F</span>
              </span>
              <span className="font-hero text-2xl font-normal uppercase tracking-[0.06em] text-white">
                {SITE.name}
              </span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-zinc-400">
              {SITE.tagline} Proses cepat, ringan, dan langsung terhubung ke WhatsApp admin
              tanpa ribet.
            </p>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-editorial bg-yolk px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-yolk-bright"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp: {SITE.whatsappDisplay}
            </a>
          </div>

          {/* Nav Columns */}
          <div className="md:col-span-3">
            <h3 className="font-display text-xs font-semibold uppercase tracking-widest text-white">
              Menu
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/" className="hover:text-yolk">
                  Beranda
                </Link>
              </li>
              <li>
                <Link href="/koleksi" className="hover:text-yolk">
                  Koleksi Jersey
                </Link>
              </li>
              <li>
                <Link href="/custom" className="hover:text-yolk">
                  Pesan Custom Tim
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="font-display text-xs font-semibold uppercase tracking-widest text-white">
              Info Pemesanan
            </h3>
            <ul className="mt-4 space-y-2 text-sm text-zinc-400">
              <li>• Ready stock kirim 1–2 hari kerja</li>
              <li>• Custom tim estimasi 7–10 hari kerja</li>
              <li>• Diskon otomatis mulai 10 pcs (8%–18%)</li>
              <li>• Pengiriman ke seluruh Indonesia</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-zinc-800 pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} {SITE.fullName}. Hak cipta dilindungi.</p>
          <p>Simple · Fast · Ready to Play</p>
        </div>
      </div>
    </footer>
  );
}
