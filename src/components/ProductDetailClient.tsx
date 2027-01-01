"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  PenTool,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Truck,
  ZoomIn,
} from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { SizeGuideModal } from "@/components/SizeGuideModal";
import { useYolkStore } from "@/components/YolkStoreProvider";
import { formatIDR } from "@/lib/format";
import { JerseySize, Product } from "@/types/yolk";

export function ProductDetailClient({
  product,
  related,
}: {
  product: Product;
  related: Product[];
}) {
  const { addToCart } = useYolkStore();
  const [activeImg, setActiveImg] = useState<"front" | "back" | "detail">("front");
  const [size, setSize] = useState<JerseySize>("L");
  const [qty, setQty] = useState(1);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [zoomed, setZoomed] = useState(false);

  const gallery = [
    { key: "front" as const, label: "Tampak Depan", src: product.images.front },
    { key: "back" as const, label: "Tampak Belakang", src: product.images.back },
    { key: "detail" as const, label: "Detail Serat Kain", src: product.images.detail },
  ];

  const currentSrc = gallery.find((g) => g.key === activeImg)?.src ?? product.images.front;

  const handleAdd = () => {
    addToCart({
      key: `${product.id}-${size}`,
      productId: product.id,
      slug: product.slug,
      name: product.name,
      category: product.category,
      size,
      quantity: qty,
      unitPrice: product.price,
      image: product.images.front,
      fabric: product.fabric,
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <Link
        href="/koleksi"
        className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-slate hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Koleksi
      </Link>

      <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Left: Editorial Gallery */}
        <div className="lg:col-span-7">
          <div className="flex flex-col-reverse gap-4 sm:flex-row">
            <div className="flex gap-3 sm:w-24 sm:flex-col">
              {gallery.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActiveImg(item.key)}
                  className={`relative aspect-[3/4] w-20 shrink-0 overflow-hidden border transition-all sm:w-full ${
                    activeImg === item.key
                      ? "border-ink ring-1 ring-ink"
                      : "border-mist opacity-70 hover:opacity-100"
                  }`}
                >
                  <img
                    src={item.src}
                    alt={item.label}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>

            <div className="relative flex-1 overflow-hidden bg-[#F2F2EF]">
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                className="group relative block aspect-[3/4] w-full overflow-hidden text-left"
                aria-label="Zoom gambar produk"
              >
                <img
                  src={currentSrc}
                  alt={product.name}
                  className={`h-full w-full object-cover transition-transform duration-500 ${
                    zoomed ? "scale-150 cursor-zoom-out" : "cursor-zoom-in group-hover:scale-105"
                  }`}
                />
                <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-editorial bg-ink/75 px-3 py-1.5 text-[11px] font-medium text-white backdrop-blur-sm">
                  <ZoomIn className="h-3.5 w-3.5" />
                  {zoomed ? "Reset Zoom" : "Klik untuk Zoom"}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Right: Product Info & Actions */}
        <div className="lg:col-span-5">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-slate">
              {product.category}
            </span>
            {product.badge && (
              <span className="rounded-editorial bg-yolk px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                {product.badge}
              </span>
            )}
          </div>

          <h1 className="mt-2 font-display text-3xl font-bold tracking-tightest text-ink sm:text-4xl">
            {product.name}
          </h1>
          <p className="mt-1 text-sm text-slate">{product.subtitle}</p>

          <div className="mt-5 flex items-baseline gap-3 border-b border-mist pb-5">
            <span className="font-display text-3xl font-bold tabular-nums text-ink">
              {formatIDR(product.price)}
            </span>
            {product.compareAtPrice && (
              <span className="text-base tabular-nums text-slate line-through">
                {formatIDR(product.compareAtPrice)}
              </span>
            )}
            <span className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
              <Check className="h-3.5 w-3.5" /> Ready Stock
            </span>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-slate">{product.description}</p>

          {/* Size Selector */}
          <div className="mt-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-ink">
                Pilih Ukuran
              </span>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(true)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-ink underline-offset-4 hover:underline"
              >
                <Ruler className="h-3.5 w-3.5" /> Panduan Ukuran
              </button>
            </div>
            <div className="mt-3 grid grid-cols-6 gap-2">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSize(s)}
                  className={`rounded-editorial border py-2.5 text-sm font-semibold transition-colors ${
                    size === s
                      ? "border-ink bg-ink text-white"
                      : "border-mist bg-surface text-ink hover:border-ink"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Qty & Buttons */}
          <div className="mt-6 flex items-center gap-3">
            <div className="inline-flex items-center border border-mist bg-surface">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="h-12 w-10 text-lg font-medium hover:bg-mist"
              >
                −
              </button>
              <span className="w-10 text-center text-sm font-bold tabular-nums">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => q + 1)}
                className="h-12 w-10 text-lg font-medium hover:bg-mist"
              >
                +
              </button>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className="flex h-12 flex-1 items-center justify-center gap-2 rounded-editorial bg-ink px-6 text-xs font-bold uppercase tracking-widest text-white transition-colors hover:bg-yolk hover:text-white"
            >
              <ShoppingBag className="h-4 w-4" />
              Tambah ke Keranjang
            </button>
          </div>

          <Link
            href={`/custom?base=${product.slug}`}
            className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-editorial border border-ink bg-transparent text-xs font-bold uppercase tracking-widest text-ink transition-colors hover:bg-ink hover:text-white"
          >
            <PenTool className="h-4 w-4" />
            Custom Model Ini untuk Tim
          </Link>

          {/* Wholesale Tier Box */}
          <div className="mt-6 border border-mist bg-yolk-soft p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-ink">
              Harga Grosir Tim Otomatis
            </p>
            <div className="mt-2 grid grid-cols-3 gap-2 text-center text-xs">
              <div className="bg-surface p-2">
                <p className="font-bold text-ink">10–14 pcs</p>
                <p className="text-slate">Diskon 8%</p>
              </div>
              <div className="bg-surface p-2">
                <p className="font-bold text-ink">15–29 pcs</p>
                <p className="text-slate">Diskon 12%</p>
              </div>
              <div className="bg-surface p-2">
                <p className="font-bold text-ink">30+ pcs</p>
                <p className="text-slate">Diskon 18%</p>
              </div>
            </div>
          </div>

          {/* Technical Specs */}
          <div className="mt-6 divide-y divide-mist border-y border-mist text-sm">
            <div className="flex justify-between py-3">
              <span className="text-slate">Bahan Utama</span>
              <span className="font-semibold text-ink">{product.fabric}</span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-slate">Gramasi</span>
              <span className="font-semibold text-ink">{product.gsm}</span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-slate">Model Kerah</span>
              <span className="font-semibold text-ink">{product.collar}</span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-slate">Teknik Cetak</span>
              <span className="font-semibold text-ink">{product.printing}</span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-slate">Estimasi Kirim</span>
              <span className="font-semibold text-ink">{product.leadTime}</span>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 text-xs text-slate">
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-ink" /> JNE, J&T, SiCepat
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-ink" /> Garansi Warna Anti-Luntur
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      <section className="mt-20 border-t border-mist pt-14">
        <h2 className="font-display text-2xl font-bold tracking-tight text-ink">
          Rekomendasi Lainnya
        </h2>
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      </section>

      <SizeGuideModal open={sizeGuideOpen} onClose={() => setSizeGuideOpen(false)} />
    </div>
  );
}
