import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  CreditCard,
  Layers,
  PenTool,
  Truck,
  Upload,
} from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { FABRICS, PRODUCTS } from "@/data/catalog";
import { assetPath } from "@/lib/format";

const COLLECTIONS = [
  {
    name: "Futsal",
    subtitle: "Tempo cepat, bobot ringan",
    image: assetPath("/images/jersey-futsal-black.jpg"),
    href: "/koleksi?kategori=Futsal",
  },
  {
    name: "Sepak Bola",
    subtitle: "Match kit 90 menit",
    image: assetPath("/images/jersey-football-white.jpg"),
    href: "/koleksi?kategori=Sepak+Bola",
  },
  {
    name: "Basket",
    subtitle: "Siluet court pro-league",
    image: assetPath("/images/jersey-basket-amber.jpg"),
    href: "/koleksi?kategori=Basket",
  },
  {
    name: "Esport",
    subtitle: "Tajam di depan kamera",
    image: assetPath("/images/jersey-esport-slate.jpg"),
    href: "/koleksi?kategori=Esport",
  },
];

const CUSTOM_STEPS = [
  {
    step: "01",
    title: "Upload Sketsa",
    desc: "Kirim foto sketsa kasar atau referensi warna (JPG, PNG, PDF) beserta roster pemain tim.",
    icon: Upload,
  },
  {
    step: "02",
    title: "Mockup Studio",
    desc: "Tim desainer Yolk menerjemahkan konsep kamu menjadi mockup presisi depan & belakang.",
    icon: PenTool,
  },
  {
    step: "03",
    title: "Review & Revisi",
    desc: "Tinjau langsung di web. Gratis 2× revisi sebelum menekan tombol Setujui Desain.",
    icon: CheckCircle2,
  },
  {
    step: "04",
    title: "Bayar & Produksi",
    desc: "DP 50% atau lunas via QRIS / VA otomatis. Produksi cepat lalu kirim ke seluruh Indonesia.",
    icon: Truck,
  },
];

export default function HomePage() {
  const featuredProducts = PRODUCTS.filter((p) => p.isFeatured);

  return (
    <div className="flex flex-col">
      {/* HERO SECTION — Above the fold editorial */}
      <section className="relative min-h-[82vh] w-full overflow-hidden bg-ink">
        <img
          src={assetPath("/images/hero-banner.jpg")}
          alt="Yolk Editorial Custom Jersey"
          className="absolute inset-0 h-full w-full object-cover object-right md:object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-ink/15" />

        <div className="relative mx-auto flex min-h-[82vh] max-w-7xl flex-col justify-between px-4 py-12 sm:px-6 lg:px-8">
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-widest text-white backdrop-blur-sm">
            <span className="h-2 w-2 rounded-full bg-yolk" />
            Season 2026 Editorial Drop
          </div>

          <div className="my-12 max-w-2xl">
            <h1 className="font-hero text-5xl font-normal uppercase leading-[0.94] tracking-[0.01em] text-white sm:text-7xl lg:text-[92px]">
              DIRANCANG UNTUK{" "}
              <span className="text-yolk">MENANG</span> DI SETIAP BABAK.
            </h1>
            <p className="mt-6 max-w-lg text-base leading-relaxed text-zinc-200 sm:text-lg">
              Jersey ready stock berestetika editorial dan layanan custom tim tanpa pindah ke
              WhatsApp. Unggah sketsa kamu, review mockup, dan bayar otomatis via QRIS atau VA.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/koleksi"
                className="inline-flex items-center gap-2 rounded-editorial bg-yolk px-7 py-4 text-xs font-bold uppercase tracking-widest text-ink transition-all hover:bg-yolk-bright"
              >
                Belanja Koleksi
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/custom"
                className="inline-flex items-center gap-2 rounded-editorial border border-white/60 bg-white/5 px-7 py-4 text-xs font-bold uppercase tracking-widest text-white backdrop-blur-sm transition-all hover:border-white hover:bg-white hover:text-ink"
              >
                Buat Custom Jersey
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Bottom minimal stats strip */}
          <div className="grid grid-cols-2 gap-6 border-t border-white/15 pt-6 text-white sm:grid-cols-4">
            <div>
              <p className="font-display text-2xl font-bold text-yolk">7–10 Hari</p>
              <p className="text-xs text-zinc-300">Estimasi Produksi Tim</p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold">2× Gratis</p>
              <p className="text-xs text-zinc-300">Revisi Mockup Studio</p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold">DP 50%</p>
              <p className="text-xs text-zinc-300">Atau Lunas Otomatis</p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold">QRIS & VA</p>
              <p className="text-xs text-zinc-300">BCA · Mandiri · BNI · BRI</p>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED COLLECTIONS */}
      <section className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate">
              Kategori Pilihan
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tightest text-ink sm:text-4xl">
              Siluet untuk setiap arena.
            </h2>
          </div>
          <Link
            href="/koleksi"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-ink underline-offset-4 hover:underline"
          >
            Lihat Semua <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {COLLECTIONS.map((col) => (
            <Link
              key={col.name}
              href={col.href}
              className="group relative aspect-[3/4] overflow-hidden bg-[#F2F2EF]"
            >
              <img
                src={col.image}
                alt={col.name}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between text-white">
                <div>
                  <h3 className="font-display text-xl font-bold tracking-tight">
                    {col.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-zinc-200">{col.subtitle}</p>
                </div>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-ink transition-colors group-hover:bg-yolk">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED READY STOCK PRODUCTS */}
      <section className="border-y border-mist bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate">
                Ready Stock Drop
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tightest text-ink sm:text-4xl">
                Siap kirim hari ini.
              </h2>
            </div>
            <Link
              href="/koleksi"
              className="inline-flex items-center gap-1.5 rounded-editorial border border-ink px-4 py-2.5 text-xs font-bold uppercase tracking-widest text-ink transition-colors hover:bg-ink hover:text-white"
            >
              Jelajahi 6 Model <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* EDITORIAL LOOKBOOK BANNER */}
      <section className="relative w-full overflow-hidden bg-ink">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="relative min-h-[380px] lg:col-span-7 lg:min-h-[540px]">
            <img
              src={assetPath("/images/lookbook-team.jpg")}
              alt="Yolk Team Lookbook"
              loading="lazy"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="flex flex-col justify-center bg-ink px-6 py-16 text-white sm:px-12 lg:col-span-5 lg:px-14">
            <span className="inline-flex w-fit items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-yolk">
              <Layers className="h-4 w-4" /> Custom Team Studio
            </span>
            <h2 className="mt-4 font-hero text-4xl font-normal uppercase leading-[0.98] tracking-[0.01em] sm:text-5xl lg:text-[56px]">
              Punya sketsa di kertas? Kami eksekusi jadi kit juara.
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-zinc-300">
              Tidak perlu bolak-balik chat manual. Cukup unggah referensi desain, isi tabel
              roster nama/nomor punggung, dan pantau status mockup hingga pengiriman dalam satu
              dashboard terpadu.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/custom"
                className="inline-flex items-center gap-2 rounded-editorial bg-yolk px-6 py-3.5 text-xs font-bold uppercase tracking-widest text-ink hover:bg-yolk-bright"
              >
                Unggah Sketsa Sekarang
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/pesanan?id=YLK-2026-002"
                className="inline-flex items-center gap-2 rounded-editorial border border-zinc-600 px-6 py-3.5 text-xs font-bold uppercase tracking-widest text-white hover:border-white"
              >
                Lihat Demo Review
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4-STEP CUSTOM FLOW */}
      <section className="editorial-grid-bg border-b border-mist">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate">
              Alur Pemesanan Custom
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tightest text-ink sm:text-4xl">
              Dari ide kasar ke paket siap bertanding.
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {CUSTOM_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="flex flex-col justify-between border border-mist bg-surface p-6 transition-colors hover:border-ink"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-display text-3xl font-bold text-mist">
                        {item.step}
                      </span>
                      <span className="flex h-10 w-10 items-center justify-center rounded-editorial bg-canvas text-ink">
                        <Icon className="h-5 w-5" strokeWidth={1.75} />
                      </span>
                    </div>
                    <h3 className="mt-6 font-display text-xl font-bold tracking-tight text-ink">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FABRIC TECHNOLOGY CLOSE-UP */}
      <section className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate">
              Material & Konstruksi
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tightest text-ink sm:text-4xl">
              Terasa berbeda sejak sentuhan pertama.
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-slate lg:col-span-5">
            Semua jersey Yolk menggunakan tinta sublimasi ramah kulit yang menyatu dengan serat
            kain — ringan, anti-luntur, dan tidak menempel saat berkeringat.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {FABRICS.slice(0, 2).map((fabric) => (
            <div key={fabric.id} className="group overflow-hidden border border-mist bg-surface">
              <div className="aspect-[16/10] w-full overflow-hidden bg-ink">
                <img
                  src={fabric.image}
                  alt={fabric.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-2xl font-bold tracking-tight text-ink">
                    {fabric.name}
                  </h3>
                  <span className="rounded-editorial bg-canvas px-2.5 py-1 text-xs font-semibold text-ink">
                    {fabric.gsm}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate">
                  {fabric.description}
                </p>
                <div className="mt-5 grid grid-cols-2 gap-4 border-t border-mist pt-4 text-xs">
                  <div>
                    <span className="text-slate">Sirkulasi Udara</span>
                    <p className="mt-0.5 font-semibold text-ink">{fabric.breathability}</p>
                  </div>
                  <div>
                    <span className="text-slate">Cocok Untuk</span>
                    <p className="mt-0.5 font-semibold text-ink">{fabric.bestFor}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* WHOLESALE / TEAM TIER CTA */}
      <section className="bg-yolk">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 py-16 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-ink">
              <CreditCard className="h-4 w-4" /> Harga Grosir Otomatis
            </div>
            <h2 className="mt-3 font-hero text-4xl font-normal uppercase leading-[0.98] tracking-[0.01em] text-ink sm:text-5xl">
              Pesan untuk satu tim, hemat hingga 18%.
            </h2>
            <p className="mt-3 text-sm text-ink/80">
              10–14 pcs diskon 8% · 15–29 pcs diskon 12% · 30+ pcs diskon 18%. Harga dihitung
              transparan langsung saat kamu mengisi jumlah pesanan.
            </p>
          </div>
          <Link
            href="/custom"
            className="inline-flex shrink-0 items-center gap-2 rounded-editorial bg-ink px-8 py-4 text-xs font-bold uppercase tracking-widest text-white transition-colors hover:bg-zinc-800"
          >
            Hitung Estimasi Tim
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
