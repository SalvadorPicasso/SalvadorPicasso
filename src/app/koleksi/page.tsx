"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { PRODUCTS, SPORT_CATEGORIES } from "@/data/catalog";
import { SportCategory } from "@/types/yolk";

function KoleksiContent() {
  const searchParams = useSearchParams();
  const initialCat = searchParams.get("kategori") as SportCategory | null;

  const [category, setCategory] = useState<string>(
    initialCat && SPORT_CATEGORIES.includes(initialCat) ? initialCat : "Semua"
  );
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<"featured" | "price_asc" | "price_desc">("featured");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = PRODUCTS.filter((p) => {
      const matchCat = category === "Semua" || p.category === category;
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.fabric.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
    if (sortBy === "price_asc") return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === "price_desc") return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [category, query, sortBy]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      {/* Header */}
      <div className="flex flex-col justify-between gap-6 border-b border-mist pb-8 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate">
            Katalog Ready Stock
          </p>
          <h1 className="mt-2 font-hero text-5xl font-normal uppercase leading-none tracking-[0.01em] text-ink sm:text-6xl">
            Koleksi FANG.
          </h1>
          <p className="mt-2 max-w-lg text-sm text-slate">
            Pilih siluet siap kirim atau gunakan salah satu model sebagai dasar desain custom
            untuk tim kamu.
          </p>
        </div>
        <Link
          href="/custom"
          className="inline-flex w-fit items-center gap-2 rounded-editorial bg-ink px-5 py-3 text-xs font-bold uppercase tracking-widest text-white hover:bg-yolk hover:text-white"
        >
          Desain dari Nol <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Filters Toolbar */}
      <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {["Semua", ...SPORT_CATEGORIES].map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-editorial border px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors ${
                  active
                    ? "border-ink bg-ink text-white"
                    : "border-mist bg-surface text-slate hover:border-ink hover:text-ink"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari model atau bahan..."
              className="w-full rounded-editorial border border-mist bg-surface py-2 pl-9 pr-3 text-sm text-ink placeholder:text-slate focus:border-ink focus:outline-none sm:w-56"
            />
          </div>
          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value as "featured" | "price_asc" | "price_desc")
            }
            className="rounded-editorial border border-mist bg-surface px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none"
          >
            <option value="featured">Urutkan: Unggulan</option>
            <option value="price_asc">Harga: Terendah</option>
            <option value="price_desc">Harga: Tertinggi</option>
          </select>
        </div>
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div className="mt-16 border border-dashed border-mist bg-surface py-20 text-center">
          <p className="font-display text-xl font-bold text-ink">
            Tidak ada produk yang cocok
          </p>
          <p className="mt-1 text-sm text-slate">
            Coba kata kunci lain atau ubah filter kategori.
          </p>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function KoleksiPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-slate">
          Memuat katalog...
        </div>
      }
    >
      <KoleksiContent />
    </Suspense>
  );
}
