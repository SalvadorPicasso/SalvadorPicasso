# Product Requirements Document (PRD): Custom Jersey E-Commerce Platform

| Informasi Dokumen | Detail |
| :--- | :--- |
| **Nama Proyek** | *Premium Custom Jersey Web Store* (Nama *placeholder*: **ApexKit** / disesuaikan nanti) |
| **Jenis Produk** | Web Application (Responsive Desktop & Mobile) |
| **Tahap** | MVP (*Minimum Viable Product*) |
| **Target Pasar** | Tim olahraga (futsal, sepak bola, basket, esport), komunitas, instansi, dan pembeli satuan di Indonesia |

---

## 1. Latar Belakang & Tujuan

### Masalah (*Problem Statement*)
Mayoritas website toko jersey lokal tampil kaku dan "flat"—hanya berupa katalog gambar statis dengan teks harga yang minim *storytelling*. Di sisi lain, proses pemesanan *custom* sering kali terputus karena pembeli harus beralih ke WhatsApp untuk mengirim sketsa desain, melakukan revisi, dan konfirmasi pembayaran manual.

### Tujuan Produk
1. **Meningkatkan Kepercayaan & Konversi:** Menghadirkan tampilan visual yang dinamis, bersih, dan editorial (*high-impact photography*, tipografi tegas, navigasi simpel) setara *brand* global seperti Nike.
2. **Alur *Custom* Terintegrasi:** Memungkinkan pembeli mengunggah sketsa/referensi desain langsung di web untuk dieksekusi oleh tim desain/admin tanpa harus berpindah aplikasi.
3. **Transaksi *Seamless*:** Menyediakan sistem pembayaran otomatis di dalam web (QRIS, Transfer Bank/Virtual Account, dan opsi pembayaran populer lainnya).

---

## 2. Target Pengguna (*User Personas*)
* **Kapten Tim / Manajer Komunitas (B2B/Grup):** Membeli dalam jumlah banyak (10–50+ *pcs*), punya konsep/sketsa kasar, butuh kejelasan harga grosir, *size chart*, dan pelacakan status produksi.
* **Pembeli Satuan (B2C):** Mencari jersey *ready stock* atau *semi-custom* dengan tampilan keren dan proses *checkout* secepat *marketplace*.
* **Admin / Desainer Internal:** Mengelola pesanan masuk, mengunduh sketsa dari pembeli, mengunggah *mockup* hasil revisi, memvalidasi pembayaran, dan memperbarui status produksi.

---

## 3. Ruang Lingkup (*Scope*)

### *In-Scope* (Masuk di MVP)
* **Storefront & Lookbook Editorial:** Beranda dengan *hero banner* sinematik, *featured collections*, detail produk dengan galeri foto *zoom* dan detail bahan (*close-up* serat kain/sablon).
* **Custom Design Request & Upload:** Form interaktif untuk mengunggah sketsa/referensi (JPG, PNG, PDF), memilih jenis kerah, bahan, ukuran (tabel *roster* pemain untuk pesanan tim), dan catatan untuk admin.
* **Design Approval Flow (Admin ↔ Pembeli):** Notifikasi status desain (*Menunggu Mockup*, *Review Desain*, *Revisi*, *Disetujui*).
* **Checkout & Multi-Payment Gateway:** Integrasi *payment gateway* lokal (misal: Midtrans/Xendit) untuk **QRIS**, **Virtual Account (BCA, Mandiri, BNI, BRI)**, dan **Transfer Bank**.
* **Order Tracking:** Halaman pelacakan pesanan (*Menunggu Pembayaran → Desain → Produksi → Pengiriman*).

### *Out-of-Scope* (Ditunda ke Fase 2)
* Editor jersey 3D *real-time* di *browser* (di MVP cukup unggah sketsa untuk dieksekusi admin).
* Aplikasi *mobile* native (iOS/Android)—MVP cukup *Mobile-First Web App*.
* Sistem *loyalty point* / afiliasi.

---

## 4. Kebutuhan Fungsional (*User Stories & Acceptance Criteria*)

### A. Tampilan & Eksplorasi Produk (Estetika ala Nike)
* **Sebagai pembeli**, saya ingin melihat halaman utama dengan visual besar, *whitespace* yang lega, dan navigasi yang simpel agar produk terlihat premium.
  * *Acceptance Criteria:*
    * Hero section memenuhi layar atas (*above the fold*) dengan tombol CTA tegas (`Belanja Koleksi` / `Buat Custom Jersey`).
    * Halaman detail produk menampilkan: foto *on-model* (depan, belakang), *close-up* material kain, *size guide* interaktif, dan estimasi waktu pengerjaan.
    * Animasi transisi halus (*micro-interactions*) saat *hover* kartu produk atau membuka keranjang (*slide-over cart*).

### B. Pengiriman Sketsa Desain (*Custom Order*)
* **Sebagai pembeli**, saya ingin mengunggah foto/sketsa kasar desain jersey saya langsung dari web untuk dieksekusi admin.
  * *Acceptance Criteria:*
    * Pembeli dapat mengunggah minimal 1 dan maksimal 5 file referensi/sketsa (format: JPG, PNG, PDF; maks. 10 MB per file).
    * Pembeli dapat mengisi spesifikasi: jenis olahraga, pilihan kerah, jenis bahan (misal: *Dry-Fit Milano*, *Brazil*), warna dominan, serta catatan khusus.
    * Untuk pesanan tim, tersedia tabel *input* dinamis untuk **Nama Punggung, Nomor Punggung, dan Ukuran**.
    * Setelah terkirim, pembeli mendapatkan nomor tiket pesanan (*Order ID*) dan status berubah menjadi **"Menunggu Eksekusi Desain"**.

### C. Eksekusi & Persetujuan Desain (Dashboard Admin)
* **Sebagai admin/desainer**, saya ingin melihat semua sketsa yang masuk, mengunggah hasil *mockup* jadi, dan meminta persetujuan pembeli.
  * *Acceptance Criteria:*
    * Admin dapat mengunduh file sketsa dan data *roster* pemain dari dashboard.
    * Admin dapat mengunggah gambar *mockup* final (tampak depan & belakang) ke halaman pesanan pembeli.
    * Pembeli mendapat notifikasi (Email/WhatsApp) untuk melihat *mockup* dan menekan tombol **"Setujui Desain"** atau **"Minta Revisi"** (dengan kolom komentar).

### D. Pembayaran Multi-Metode (*Checkout*)
* **Sebagai pembeli**, saya ingin membayar pesanan langsung di website menggunakan QRIS atau Transfer Bank dengan verifikasi otomatis.
  * *Acceptance Criteria:*
    * Mendukung pembayaran **QRIS** (semua e-wallet & *m-banking*), **Virtual Account / Transfer Bank** (BCA, Mandiri, BNI, BRI, dll.).
    * Opsional (untuk pesanan *custom*): mendukung skema **DP (misal 50%)** saat desain disetujui, dan **Pelunasan** sebelum pengiriman.
    * Status pembayaran terverifikasi otomatis via *webhook* dari *payment gateway* tanpa perlu kirim bukti transfer manual.

---

## 5. Alur Pengguna (*User Flow*)

```text
[Pembeli Buka Web] 
   │
   ├─► Beli Ready Stock ──► Pilih Ukuran ──► Keranjang ──► Checkout (QRIS / Bank) ──► Pengiriman
   │
   └─► Pesan Custom ──────► Upload Sketsa & Isi Detail ──► Admin Buat Mockup
                                                                  │
                                            Pembeli Review ◄──────┘
                                             ├── Minta Revisi (Kembali ke Admin)
                                             └── Setujui Desain ──► Checkout (QRIS / Bank / DP) ──► Produksi ──► Pengiriman
```

---

## 6. Kebutuhan Non-Fungsional
* **Performa:** Waktu muat halaman (*page load*) kurang dari 2,5 detik meski menggunakan gambar resolusi tinggi (menggunakan kompresi WebP dan *lazy loading*).
* **Responsivitas:** Pengalaman di layar *smartphone* sama mulusnya dengan *desktop* (*mobile-first*), terutama untuk tombol *checkout* dan unggah sketsa dari kamera/galeri HP.
* **Keamanan:** Semua transaksi menggunakan HTTPS dan *payment gateway* berlisensi (tidak menyimpan data kartu/rekening langsung di server toko).
* **Skalabilitas:** Penyimpanan gambar sketsa/mockup menggunakan *cloud storage* terpisah (seperti AWS S3 / Cloudflare R2) agar server web tetap ringan.

---

## 7. Metrik Keberhasilan (KPI)
* **Conversion Rate:** Persentase pengunjung yang berhasil mengirimkan *request* desain atau menyelesaikan *checkout*.
* **Design Approval Time:** Rata-rata waktu dari pembeli unggah sketsa hingga *mockup* disetujui.
* **Payment Success Rate:** Persentase transaksi QRIS/Transfer Bank yang berhasil dibayar sebelum kedaluwarsa.

---

## 8. Risiko & Pertanyaan Terbuka (*Open Questions*)
1. **Model Pembayaran *Custom*:** Apakah pembayaran wajib **lunas di awal** setelah desain disetujui, atau mendukung **sistem DP 50%**?
2. **Batas Revisi:** Berapa kali pembeli berhak meminta revisi desain gratis sebelum dikenakan biaya tambahan?
3. **Integrasi Pengiriman:** Apakah ongkos kirim perlu dihitung otomatis di web (menggunakan API seperti RajaOngkir/Biteship untuk JNE, J&T, SiCepat)?