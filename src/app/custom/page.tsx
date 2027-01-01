"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { MessageCircle, Ruler } from "lucide-react";
import { SizeGuideModal } from "@/components/SizeGuideModal";
import {
  COLLAR_OPTIONS,
  COLOR_SWATCHES,
  FABRICS,
  PRODUCTS,
  SPORT_CATEGORIES,
} from "@/data/catalog";
import { formatIDR, getBulkDiscountRate } from "@/lib/format";
import { SITE, buildWhatsAppUrl } from "@/lib/site";
import { CollarType, FabricType, SportCategory } from "@/types/yolk";

const BASE_CUSTOM_PRICE = 155000;

function CustomFormContent() {
  const searchParams = useSearchParams();
  const baseSlug = searchParams.get("base");
  const baseProduct = PRODUCTS.find((p) => p.slug === baseSlug);

  const [sport, setSport] = useState<SportCategory>(
    baseProduct?.category ?? "Futsal"
  );
  const [collar, setCollar] = useState<CollarType>(
    baseProduct?.collar ?? "V-Neck"
  );
  const [fabric, setFabric] = useState<FabricType>(
    baseProduct?.fabric ?? "Dry-Fit Milano"
  );
  const [primaryColor, setPrimaryColor] = useState(COLOR_SWATCHES[0].name);
  const [secondaryColor, setSecondaryColor] = useState(COLOR_SWATCHES[2].name);
  const [quantity, setQuantity] = useState(12);
  const [customerName, setCustomerName] = useState("");
  const [teamName, setTeamName] = useState("");
  const [notes, setNotes] = useState("");
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  const fabricInfo = FABRICS.find((f) => f.id === fabric) ?? FABRICS[0];
  const unitPrice = BASE_CUSTOM_PRICE + fabricInfo.surcharge;
  const subtotal = unitPrice * quantity;
  const discountRate = getBulkDiscountRate(quantity);
  const discount = Math.round(subtotal * discountRate);
  const total = subtotal - discount;

  const waMessage = useMemo(() => {
    const lines = [
      `Halo ${SITE.name}, saya ingin pesan *Jersey Custom*:`,
      "",
      ...(baseProduct ? [`Model Referensi: ${baseProduct.name}`] : []),
      `Nama: ${customerName.trim() || "-"}`,
      `Nama Tim: ${teamName.trim() || "-"}`,
      `Cabang Olahraga: ${sport}`,
      `Model Kerah: ${collar}`,
      `Bahan: ${fabric} (${fabricInfo.gsm})`,
      `Warna Utama: ${primaryColor}`,
      `Warna Aksen: ${secondaryColor}`,
      `Jumlah: ${quantity} pcs`,
      "",
      `Estimasi Harga/pcs: ${formatIDR(unitPrice)}`,
      ...(discount > 0
        ? [`Diskon Grosir (${Math.round(discountRate * 100)}%): -${formatIDR(discount)}`]
        : []),
      `*Estimasi Total: ${formatIDR(total)}* (belum termasuk ongkir)`,
      "",
      `Catatan / Request Desain: ${notes.trim() || "-"}`,
      "",
      "Nanti saya lampirkan gambar sketsa/logo/daftar ukuran di chat ini. Terima kasih!",
    ];
    return lines.join("\n");
  }, [
    baseProduct,
    customerName,
    teamName,
    sport,
    collar,
    fabric,
    fabricInfo.gsm,
    primaryColor,
    secondaryColor,
    quantity,
    unitPrice,
    discount,
    discountRate,
    total,
    notes,
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="border-b border-mist pb-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate">
          Custom Jersey Tim
        </p>
        <h1 className="mt-2 font-hero text-5xl font-normal uppercase leading-none tracking-[0.01em] text-ink sm:text-6xl">
          Buat Desainmu.
        </h1>
        <p className="mt-2 max-w-xl text-sm text-slate">
          Isi spesifikasi di bawah ini untuk melihat estimasi harga otomatis, lalu kirim
          langsung ke WhatsApp {SITE.name}. Sketsa, logo, dan daftar nama/nomor punggung bisa
          dikirim lewat chat.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Form Left */}
        <div className="space-y-8 lg:col-span-8">
          {/* 1. Info Dasar */}
          <section className="border border-mist bg-surface p-6">
            <h2 className="font-display text-lg font-bold text-ink">
              1. Data Pemesan & Tim
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate">
                  Nama Kamu
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Contoh: Bima"
                  className="mt-1.5 w-full rounded-editorial border border-mist bg-white px-3.5 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate">
                  Nama Tim / Komunitas (opsional)
                </label>
                <input
                  type="text"
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  placeholder="Contoh: FANG FC"
                  className="mt-1.5 w-full rounded-editorial border border-mist bg-white px-3.5 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* 2. Kategori & Kerah */}
          <section className="border border-mist bg-surface p-6">
            <h2 className="font-display text-lg font-bold text-ink">
              2. Olahraga & Model Kerah
            </h2>

            <div className="mt-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate">
                Cabang Olahraga
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {SPORT_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSport(cat)}
                    className={`rounded-editorial border px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors ${
                      sport === cat
                        ? "border-ink bg-ink text-white"
                        : "border-mist bg-white text-slate hover:border-ink hover:text-ink"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate">
                Model Kerah
              </p>
              <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {COLLAR_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setCollar(opt.id)}
                    className={`rounded-editorial border p-3 text-left transition-colors ${
                      collar === opt.id
                        ? "border-ink bg-ink text-white"
                        : "border-mist bg-white text-ink hover:border-ink"
                    }`}
                  >
                    <p className="text-sm font-bold">{opt.label}</p>
                    <p
                      className={`mt-0.5 text-xs ${
                        collar === opt.id ? "text-zinc-300" : "text-slate"
                      }`}
                    >
                      {opt.note}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* 3. Bahan */}
          <section className="border border-mist bg-surface p-6">
            <h2 className="font-display text-lg font-bold text-ink">
              3. Pilihan Bahan
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {FABRICS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFabric(f.id)}
                  className={`rounded-editorial border p-4 text-left transition-colors ${
                    fabric === f.id
                      ? "border-ink bg-yolk-soft"
                      : "border-mist bg-white hover:border-ink"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-base font-bold text-ink">
                      {f.name}
                    </span>
                    <span className="text-xs font-semibold text-slate">
                      {f.surcharge > 0 ? `+${formatIDR(f.surcharge)}` : "Standar"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate">
                    {f.gsm} · {f.tagline}
                  </p>
                </button>
              ))}
            </div>
          </section>

          {/* 4. Warna, Jumlah & Catatan */}
          <section className="border border-mist bg-surface p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-ink">
                4. Warna, Jumlah & Catatan
              </h2>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(true)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-ink underline-offset-4 hover:underline"
              >
                <Ruler className="h-3.5 w-3.5" /> Size Chart
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate">
                  Warna Utama
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {COLOR_SWATCHES.map((c) => (
                    <button
                      key={`primary-${c.name}`}
                      type="button"
                      onClick={() => setPrimaryColor(c.name)}
                      title={c.name}
                      className={`h-8 w-8 rounded-full border-2 transition-transform ${
                        primaryColor === c.name
                          ? "scale-110 border-ink ring-2 ring-yolk"
                          : "border-black/15"
                      }`}
                      style={{ backgroundColor: c.hex }}
                      aria-label={`Pilih warna utama ${c.name}`}
                    />
                  ))}
                </div>
                <p className="mt-1.5 text-xs text-slate">{primaryColor}</p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate">
                  Warna Aksen
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {COLOR_SWATCHES.map((c) => (
                    <button
                      key={`secondary-${c.name}`}
                      type="button"
                      onClick={() => setSecondaryColor(c.name)}
                      title={c.name}
                      className={`h-8 w-8 rounded-full border-2 transition-transform ${
                        secondaryColor === c.name
                          ? "scale-110 border-ink ring-2 ring-yolk"
                          : "border-black/15"
                      }`}
                      style={{ backgroundColor: c.hex }}
                      aria-label={`Pilih warna aksen ${c.name}`}
                    />
                  ))}
                </div>
                <p className="mt-1.5 text-xs text-slate">{secondaryColor}</p>
              </div>
            </div>

            <div className="mt-6">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate">
                Jumlah Pesanan (pcs)
              </label>
              <div className="mt-2 flex items-center gap-3">
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={quantity}
                  onChange={(e) =>
                    setQuantity(Math.max(1, Number(e.target.value) || 1))
                  }
                  className="w-28 rounded-editorial border border-mist bg-white px-3.5 py-2.5 text-sm font-bold tabular-nums text-ink focus:border-ink focus:outline-none"
                />
                <div className="flex flex-wrap gap-1.5">
                  {[6, 12, 16, 24, 30].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setQuantity(preset)}
                      className="rounded-editorial border border-mist bg-white px-2.5 py-1.5 text-xs font-semibold text-ink hover:border-ink"
                    >
                      {preset} pcs
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate">
                Catatan Desain / Daftar Ukuran Singkat
              </label>
              <textarea
                rows={4}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Contoh: Logo di dada kiri, sponsor di tengah, list ukuran M(4) L(5) XL(3)..."
                className="mt-1.5 w-full rounded-editorial border border-mist bg-white px-3.5 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
              />
            </div>
          </section>
        </div>

        {/* Sticky Summary Right */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 border border-ink bg-surface p-6">
            <h2 className="font-display text-xl font-bold text-ink">
              Ringkasan Estimasi
            </h2>

            <dl className="mt-4 space-y-2.5 border-b border-mist pb-4 text-sm">
              <div className="flex justify-between gap-2">
                <dt className="text-slate">Olahraga</dt>
                <dd className="font-semibold text-ink">{sport}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate">Kerah</dt>
                <dd className="font-semibold text-ink">{collar}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate">Bahan</dt>
                <dd className="font-semibold text-ink">{fabric}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate">Warna</dt>
                <dd className="text-right font-semibold text-ink">
                  {primaryColor} / {secondaryColor}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate">Jumlah</dt>
                <dd className="font-semibold tabular-nums text-ink">{quantity} pcs</dd>
              </div>
            </dl>

            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between text-slate">
                <span>Harga per pcs</span>
                <span className="tabular-nums">{formatIDR(unitPrice)}</span>
              </div>
              <div className="flex justify-between text-slate">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatIDR(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Diskon Grosir ({Math.round(discountRate * 100)}%)</span>
                  <span className="tabular-nums">-{formatIDR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-mist pt-3 font-display text-xl font-bold text-ink">
                <span>Estimasi Total</span>
                <span className="tabular-nums">{formatIDR(total)}</span>
              </div>
            </div>

            <p className="mt-2 text-xs text-slate">
              *Harga estimasi belum termasuk ongkir. Finalisasi harga & mockup dilakukan via
              WhatsApp.
            </p>

            <a
              href={buildWhatsAppUrl(waMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-editorial bg-emerald-600 py-3.5 text-sm font-bold uppercase tracking-wider text-white transition-colors hover:bg-emerald-700"
            >
              <MessageCircle className="h-4 w-4" />
              Kirim ke WhatsApp
            </a>
          </div>
        </aside>
      </div>

      <SizeGuideModal open={sizeGuideOpen} onClose={() => setSizeGuideOpen(false)} />
    </div>
  );
}

export default function CustomPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-slate">
          Memuat form custom...
        </div>
      }
    >
      <CustomFormContent />
    </Suspense>
  );
}
