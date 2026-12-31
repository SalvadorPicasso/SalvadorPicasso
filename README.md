# Yolk — Premium Custom Jersey & Sportswear E-Commerce Platform

Web store e-commerce jersey custom & ready stock berestetika editorial (dibangun berdasarkan [PRD](prd_custom_jersey_e_commerce_platform.md)) menggunakan **Next.js 15 (App Router)**, **TypeScript**, dan **Tailwind CSS**.

## Fitur Utama (MVP)

- **Storefront & Lookbook Editorial (`/`)** — Hero banner full-bleed, kategori pilihan, drop ready stock, teknologi bahan (Dry-Fit Milano, Brazil Honeycomb, Aero Waffle, AirMesh Pro), dan teaser harga grosir tim.
- **Katalog Produk (`/koleksi`)** — Filter olahraga (Futsal, Sepak Bola, Basket, Esport, Training), pencarian, pengurutan harga, hover preview belakang & quick add ukuran.
- **Detail Produk (`/produk/[slug]`)** — Galeri foto depan, belakang, dan close-up kain dengan fitur zoom, modal panduan ukuran (*size guide*), tier diskon grosir otomatis, serta tombol *Custom Model Ini*.
- **Custom Design Request & Upload (`/custom`)** — Drag & drop sketsa referensi (1–5 file JPG/PNG/PDF, maks. 10 MB), konfigurasi kerah/bahan/warna, tabel roster dinamis (nama punggung, nomor, ukuran), kalkulator diskon grosir tim (8% / 12% / 18%), estimasi DP 50%, dan pemilihan kurir.
- **Lacak Pesanan & Persetujuan Desain (`/lacak` & `/pesanan/[orderId]`)** — Review mockup depan & belakang, kuota **2× revisi gratis** (revisi ke-3+ otomatis menambah biaya studio Rp35.000), tombol **Setujui Desain**, timeline status real-time.
- **Multi-Payment Checkout (`/checkout` & Payment Panel)** — Mendukung **DP 50%** atau **Lunas 100%** untuk pesanan custom, **QRIS**, **Virtual Account (BCA, Mandiri, BNI, BRI)**, dan **Transfer Bank** lengkap dengan endpoint simulasi webhook (`POST /api/payments/webhook`).
- **Studio Admin / Desainer (`/admin`)** — Ringkasan KPI (Total Pesanan, Antrean Mockup, Payment Success Rate, Dana Terverifikasi), unduh sketsa pembeli, export **CSV roster pemain**, unggah mockup depan & belakang ke halaman pembeli, dan update resi pengiriman.

## Tiket Demo Siap Uji

| Order ID | Jenis | Status Awal | Alur untuk Dicoba |
| :--- | :--- | :--- | :--- |
| `YLK-2026-001` | Custom Futsal (12 pcs) | Menunggu Eksekusi Desain | Buka `/admin` → unggah mockup & export CSV roster |
| `YLK-2026-002` | Custom Sepak Bola (16 pcs) | Review Desain | Buka `/pesanan/YLK-2026-002` → Setujui / Revisi → Bayar DP 50% |
| `YLK-2026-003` | Ready Stock (2 pcs) | Produksi | Sudah terverifikasi via webhook QRIS |

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser.

## Push ke GitHub

Repository git lokal sudah disiapkan dengan commit awal. Untuk mengunggah ke GitHub kamu:

```bash
git remote add origin https://github.com/<username>/<nama-repo>.git
git branch -M main
git push -u origin main
```

## Catatan Arsitektur

- Data pesanan disimpan melalui REST API (`src/app/api/orders/**`) ke file lokal `data/orders.json` dengan fallback `localStorage` di sisi klien agar tetap mulus saat dijalankan di environment *serverless*.
- Untuk produksi penuh, sambungkan `src/lib/server-db.ts` ke database (PostgreSQL/Supabase), `src/app/api/payments/webhook/route.ts` ke Midtrans/Xendit asli, dan penyimpanan file sketsa/mockup ke Cloudflare R2 / AWS S3.
