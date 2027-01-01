import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Layers,
  MessageCircle,
  Shirt,
  Truck,
} from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { FABRICS, PRODUCTS } from "@/data/catalog";
import { assetPath } from "@/lib/format";
import { SITE, buildWhatsAppUrl } from "@/lib/site";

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

const ORDER_STEPS = [
  {
    step: "01",
    title: "Pilih Model",
    desc: "Pilih jersey ready stock di Koleksi atau isi form singkat di halaman Custom.",
    icon: Shirt,
  },
  {
    step: "02",
    title: "Kirim ke WhatsApp",
    desc: "Detail ukuran, bahan, dan jumlah otomatis terkirim rapi ke WhatsApp admin FANG.",
    icon: MessageCircle,
  },
  {
    step: "03",
    title: "Konfirmasi & Desain",
    desc: "Kami bantu finalisasi desain, mockup warna, dan total biaya termasuk ongkir.",
    icon: CheckCircle2,
  },
  {
    step: "04",
    title: "Produksi & Kirim",
    desc: "Ready stock kirim 1–2 hari kerja. Custom tim selesai 7–10 hari kerja.",
    icon: Truck,
  },
];

export default function HomePage() {
  const featuredProducts = PRODUCTS.filter((p) => p.isFeatured);
  const waCustomUrl = buildWhatsAppUrl(
    `Halo ${SITE.name}, saya mau konsultasi pembuatan jersey custom untuk tim saya.`
  );

  return (
    <div className="flex flex-col">
      {/* HERO SECTION */}
      <section className="relative min-h-[76vh] w-full overflow-hidden bg-ink sm:min-h-[82vh]">
        <img
          src={assetPath("/images/hero-banner.jpg")}
          alt={`${SITE.name} Custom Jersey`}
          className="absolute inset-0 h-full w-full object-cover object-right md:object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-ink/20" />

        <div className="relative mx-auto flex min-h-[76vh] max-w-7xl flex-col justify-between px-4 py-12 sm:min-h-[82vh] sm:px-6 lg:px-8">
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-widest text-white backdrop-blur-sm">
            <span className="h-2 w-2 rounded-full bg-yolk" />
            {SITE.name} · Custom & Ready Stock
          </div>

          <div className="my-10 max-w-2xl sm:my-12">
            <h1 className="font-hero text-5xl font-normal uppercase leading-[0.94] tracking-[0.01em] text-white sm:text-7xl lg:text-[88px]">
              DIRANCANG UNTUK{" "}
              <span className="text-yolk">MENANG</span> DI SETIAP BABAK.
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-zinc-200 sm:text-lg">
              Jersey futsal, sepak bola, basket, dan esport yang simpel dipesan. Pilih model,
              tentukan ukuran, dan langsung checkout lewat WhatsApp.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/koleksi"
                className="inline-flex items-center gap-2 rounded-editorial bg-yolk px-6 py-3.5 text-xs font-bold uppercase tracking-widest text-white transition-all hover:bg-yolk-bright sm:px-7 sm:py-4"
              >
                Lihat Koleksi
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/custom"
                className="inline-flex items-center gap-2 rounded-editorial border border-white/60 bg-white/5 px-6 py-3.5 text-xs font-bold uppercase tracking-widest text-white backdrop-blur-sm transition-all hover:border-white hover:bg-white hover:text-ink sm:px-7 sm:py-4"
              >
                Pesan Custom
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Minimal stats strip */}
          <div className="grid grid-cols-2 gap-5 border-t border-white/15 pt-6 text-white sm:grid-cols-4">
            <div>
              <p className="font-display text-xl font-bold text-yolk sm:text-2xl">1–2 Hari</p>
              <p className="text-xs text-zinc-300">Kirim Ready Stock</p>
            </div>
            <div>
              <p className="font-display text-xl font-bold sm:text-2xl">7–10 Hari</p>
              <p className="text-xs text-zinc-300">Produksi Custom Tim</p>
            </div>
            <div>
              <p className="font-display text-xl font-bold sm:text-2xl">Disc 18%</p>
              <p className="text-xs text-zinc-300">Grosir Tim (30+ pcs)</p>
            </div>
            <div>
              <p className="font-display text-xl font-bold sm:text-2xl">Order WA</p>
              <p className="text-xs text-zinc-300">Cepat Tanpa Login</p>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED COLLECTIONS */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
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

        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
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
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between text-white sm:bottom-5 sm:left-5 sm:right-5">
                <div>
                  <h3 className="font-display text-lg font-bold tracking-tight sm:text-xl">
                    {col.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-zinc-200">{col.subtitle}</p>
                </div>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-ink transition-colors group-hover:bg-yolk group-hover:text-white">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED READY STOCK PRODUCTS */}
      <section className="border-y border-mist bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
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
              Semua Koleksi <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* CUSTOM TEAM BANNER */}
      <section className="relative w-full overflow-hidden bg-ink">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="relative min-h-[300px] lg:col-span-7 lg:min-h-[480px]">
            <img
              src={assetPath("/images/lookbook-team.jpg")}
              alt={`${SITE.name} Team Lookbook`}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="flex flex-col justify-center bg-ink px-6 py-14 text-white sm:px-12 lg:col-span-5 lg:px-14">
            <span className="inline-flex w-fit items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-yolk">
              <Layers className="h-4 w-4" /> Custom Team Jersey
            </span>
            <h2 className="mt-4 font-hero text-4xl font-normal uppercase leading-[0.98] tracking-[0.01em] sm:text-5xl">
              Bikin jersey tim sesuai karakter kamu.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-zinc-300">
              Cukup isi kategori olahraga, model kerah, pilihan bahan, warna, dan jumlah pcs.
              Pesanan otomatis dikirim ke WhatsApp admin kami untuk proses mockup.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/custom"
                className="inline-flex items-center gap-2 rounded-editorial bg-yolk px-6 py-3.5 text-xs font-bold uppercase tracking-widest text-white hover:bg-yolk-bright"
              >
                Isi Form Custom
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={waCustomUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-editorial border border-zinc-600 px-6 py-3.5 text-xs font-bold uppercase tracking-widest text-white hover:border-white"
              >
                <MessageCircle className="h-4 w-4" />
                Tanya Admin
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 4-STEP ORDER FLOW */}
      <section className="editorial-grid-bg border-b border-mist">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="max-w-xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate">
              Cara Pesan
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tightest text-ink sm:text-4xl">
              4 langkah simpel dari web ke lapangan.
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {ORDER_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="flex flex-col border border-mist bg-surface p-6 transition-colors hover:border-ink"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-3xl font-bold text-mist">
                      {item.step}
                    </span>
                    <span className="flex h-10 w-10 items-center justify-center rounded-editorial bg-canvas text-ink">
                      <Icon className="h-5 w-5" strokeWidth={1.75} />
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-lg font-bold tracking-tight text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FABRIC TECHNOLOGY */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="grid grid-cols-1 items-end gap-4 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate">
              Pilihan Bahan
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tightest text-ink sm:text-4xl">
              Nyaman dipakai bertanding.
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-slate lg:col-span-5">
            Semua jersey {SITE.name} memakai tinta sublimasi yang menyatu dengan serat kain —
            ringan, cepat kering, dan tahan dicuci.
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
              <div className="p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
                    {fabric.name}
                  </h3>
                  <span className="rounded-editorial bg-canvas px-2.5 py-1 text-xs font-semibold text-ink">
                    {fabric.gsm}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate">
                  {fabric.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* WHOLESALE CTA */}
      <section className="bg-yolk">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-14 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div className="max-w-xl">
            <h2 className="font-hero text-4xl font-normal uppercase leading-[0.98] tracking-[0.01em] text-white sm:text-5xl">
              Pesan untuk satu tim, hemat hingga 18%.
            </h2>
            <p className="mt-2 text-sm text-white/85">
              10–14 pcs diskon 8% · 15–29 pcs diskon 12% · 30+ pcs diskon 18%.
            </p>
          </div>
          <Link
            href="/custom"
            className="inline-flex shrink-0 items-center gap-2 rounded-editorial bg-ink px-7 py-4 text-xs font-bold uppercase tracking-widest text-white transition-colors hover:bg-zinc-900"
          >
            Hitung Estimasi Tim
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
