"use client";

import React from "react";
import { Ruler, X } from "lucide-react";
import { SIZE_GUIDE_ROWS } from "@/data/catalog";

export function SizeGuideModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[95] flex items-center justify-center p-4">
      <button
        type="button"
        onClick={onClose}
        className="fixed inset-0 bg-ink/55 backdrop-blur-sm"
        aria-label="Tutup panduan ukuran"
      />
      <div className="relative z-10 w-full max-w-xl bg-surface p-6 shadow-2xl sm:p-8">
        <div className="flex items-center justify-between border-b border-mist pb-4">
          <div className="flex items-center gap-2.5">
            <Ruler className="h-5 w-5 text-ink" />
            <h3 className="font-display text-xl font-bold tracking-tight text-ink">
              Panduan Ukuran (Size Chart)
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center text-slate hover:bg-mist hover:text-ink"
            aria-label="Tutup"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-4 text-sm text-slate">
          Siluet Yolk menggunakan <span className="font-semibold text-ink">Athletic Regular Fit</span>.
          Jika suka potongan lebih longgar (<em>oversized</em> untuk gaya kasual/esport), naikkan 1 ukuran.
        </p>

        <div className="mt-5 overflow-x-auto border border-mist">
          <table className="w-full text-left text-sm">
            <thead className="bg-ink text-[11px] uppercase tracking-wider text-white">
              <tr>
                <th className="px-4 py-3 font-semibold">Ukuran</th>
                <th className="px-4 py-3 font-semibold">Lebar Dada</th>
                <th className="px-4 py-3 font-semibold">Panjang</th>
                <th className="px-4 py-3 font-semibold">Bahu</th>
                <th className="px-4 py-3 font-semibold">Rekomendasi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-mist">
              {SIZE_GUIDE_ROWS.map((row) => (
                <tr key={row.size} className="hover:bg-canvas">
                  <td className="px-4 py-2.5 font-display font-bold text-ink">
                    {row.size}
                  </td>
                  <td className="px-4 py-2.5 tabular-nums text-ink">{row.chest}</td>
                  <td className="px-4 py-2.5 tabular-nums text-ink">{row.length}</td>
                  <td className="px-4 py-2.5 tabular-nums text-ink">{row.shoulder}</td>
                  <td className="px-4 py-2.5 text-slate">{row.fit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mt-4 text-xs text-slate">
          Toleransi jahitan ±1–1,5 cm. Untuk pesanan tim custom, setiap pemain dapat memilih
          ukuran berbeda pada tabel roster.
        </p>
      </div>
    </div>
  );
}
