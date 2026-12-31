"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  FileText,
  ImagePlus,
  Loader2,
  Plus,
  Ruler,
  Tag,
  Trash2,
  Upload,
  Users,
  X,
} from "lucide-react";
import { SizeGuideModal } from "@/components/SizeGuideModal";
import { useYolkStore } from "@/components/YolkStoreProvider";
import {
  COLLAR_OPTIONS,
  COLOR_SWATCHES,
  COURIER_OPTIONS,
  FABRICS,
  PRODUCTS,
  SIZE_LIST,
  SPORT_CATEGORIES,
} from "@/data/catalog";
import {
  assetPath,
  formatIDR,
  generateOrderId,
  getBulkDiscountRate,
  MAX_FREE_REVISIONS,
} from "@/lib/format";
import {
  CollarType,
  FabricType,
  JerseySize,
  Order,
  RosterRow,
  SportCategory,
  UploadedFile,
} from "@/types/yolk";

const MAX_FILES = 5;
const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB
const BASE_CUSTOM_PRICE = 165000;

function CustomOrderContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const baseSlug = searchParams.get("base");
  const baseProduct = PRODUCTS.find((p) => p.slug === baseSlug);

  const { upsertOrderLocal, currentUser, calculateOfferDiscount, showToast } = useYolkStore();

  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const [sport, setSport] = useState<SportCategory>(baseProduct?.category || "Futsal");
  const [collar, setCollar] = useState<CollarType>(baseProduct?.collar || "V-Neck");
  const [fabric, setFabric] = useState<FabricType>(baseProduct?.fabric || "Dry-Fit Milano");
  const [primaryColor, setPrimaryColor] = useState(COLOR_SWATCHES[0].hex);
  const [primaryColorName, setPrimaryColorName] = useState(COLOR_SWATCHES[0].name);
  const [secondaryColor, setSecondaryColor] = useState(COLOR_SWATCHES[2].hex);
  const [isTeamOrder, setIsTeamOrder] = useState(true);
  const [singleQty, setSingleQty] = useState(1);

  const [roster, setRoster] = useState<RosterRow[]>([
    { id: "r1", playerName: "FARIS", number: "10", size: "L" },
    { id: "r2", playerName: "BIMA", number: "7", size: "M" },
    { id: "r3", playerName: "RADIT", number: "9", size: "L" },
  ]);

  const [notes, setNotes] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerWA, setCustomerWA] = useState("");
  const [city, setCity] = useState("Jakarta Selatan");
  const [address, setAddress] = useState("");
  const [courierId, setCourierId] = useState(COURIER_OPTIONS[1].id);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromoCode, setAppliedPromoCode] = useState("");
  const [promoError, setPromoError] = useState<string | null>(null);

  useEffect(() => {
    if (!currentUser) return;
    setCustomerName((prev) => prev || currentUser.name);
    setCustomerEmail((prev) => prev || currentUser.email);
    setCustomerWA((prev) => prev || currentUser.whatsapp);
  }, [currentUser]);

  const selectedFabric = useMemo(
    () => FABRICS.find((f) => f.id === fabric) || FABRICS[0],
    [fabric]
  );
  const selectedCourier = useMemo(
    () => COURIER_OPTIONS.find((c) => c.id === courierId) || COURIER_OPTIONS[0],
    [courierId]
  );

  const totalQty = isTeamOrder ? Math.max(1, roster.length) : Math.max(1, singleQty);
  const unitPrice = BASE_CUSTOM_PRICE + selectedFabric.surcharge;
  const subtotal = unitPrice * totalQty;
  const discountRate = getBulkDiscountRate(totalQty);
  const discount = Math.round(subtotal * discountRate);
  const promoResult = useMemo(() => {
    if (!appliedPromoCode) return { valid: false, discount: 0 };
    return calculateOfferDiscount(appliedPromoCode, subtotal - discount);
  }, [appliedPromoCode, subtotal, discount, calculateOfferDiscount]);
  const promoDiscount = promoResult.valid ? promoResult.discount : 0;
  const total = Math.max(0, subtotal - discount - promoDiscount + selectedCourier.price);
  const dpEstimate = Math.round(total * 0.5);

  const handleApplyPromo = () => {
    const res = calculateOfferDiscount(promoInput, subtotal - discount);
    if (!res.valid) {
      setPromoError(res.error || "Kode promo tidak valid.");
      setAppliedPromoCode("");
      return;
    }
    setPromoError(null);
    setAppliedPromoCode(promoInput.trim().toUpperCase());
    showToast("Kode promo aktif!", `Potongan ${formatIDR(res.discount)} diterapkan.`);
  };

  const processFileList = (fileList: FileList | null) => {
    if (!fileList) return;
    setUploadError(null);
    const allowed = ["image/jpeg", "image/png", "application/pdf"];
    const incoming = Array.from(fileList);

    if (files.length + incoming.length > MAX_FILES) {
      setUploadError(`Maksimal ${MAX_FILES} file referensi/sketsa.`);
      return;
    }

    incoming.forEach((file) => {
      if (!allowed.includes(file.type)) {
        setUploadError(`Format "${file.name}" tidak didukung. Gunakan JPG, PNG, atau PDF.`);
        return;
      }
      if (file.size > MAX_FILE_BYTES) {
        setUploadError(`Ukuran "${file.name}" melebihi batas 10 MB.`);
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const result = typeof reader.result === "string" ? reader.result : "";
        setFiles((prev) => [
          ...prev,
          {
            id: `f-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            name: file.name,
            type: file.type,
            size: file.size,
            dataUrl: result,
          },
        ]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleUseDemoSketch = () => {
    if (files.length >= MAX_FILES) return;
    setUploadError(null);
    setFiles((prev) => [
      ...prev,
      {
        id: `demo-${Date.now()}`,
        name: "contoh-sketsa-yolk.jpg",
        type: "image/jpeg",
        size: 658637,
        dataUrl: assetPath("/images/custom-studio.jpg"),
      },
    ]);
  };

  const addRosterRow = () => {
    setRoster((prev) => [
      ...prev,
      {
        id: `r-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        playerName: "",
        number: "",
        size: "L",
      },
    ]);
  };

  const updateRosterRow = (
    id: string,
    field: keyof Omit<RosterRow, "id">,
    value: string
  ) => {
    setRoster((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row))
    );
  };

  const removeRosterRow = (id: string) => {
    if (roster.length <= 1) return;
    setRoster((prev) => prev.filter((row) => row.id !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (files.length === 0) {
      setFormError("Unggah minimal 1 file sketsa/referensi desain (atau klik 'Pakai Sketsa Contoh').");
      return;
    }
    if (!customerName.trim() || !customerWA.trim()) {
      setFormError("Nama pemesan dan nomor WhatsApp wajib diisi.");
      return;
    }

    setSubmitting(true);
    const now = new Date().toISOString();
    const orderId = generateOrderId();

    const newOrder: Order = {
      id: orderId,
      type: "custom",
      status: "Menunggu Eksekusi Desain",
      createdAt: now,
      updatedAt: now,
      customer: {
        name: customerName.trim(),
        email: customerEmail.trim() || "-",
        whatsapp: customerWA.trim(),
        city: city.trim() || "Indonesia",
        address: address.trim() || city.trim(),
      },
      courier: selectedCourier,
      items: [],
      customSpec: {
        sport,
        collar,
        fabric,
        primaryColor,
        primaryColorName,
        secondaryColor,
        quantity: totalQty,
        isTeamOrder,
        notes: notes.trim(),
        baseProductName: baseProduct?.name || "Custom Full Sublimation",
        referenceFiles: files,
        roster: isTeamOrder ? roster : [],
        revisionCount: 0,
        maxFreeRevisions: MAX_FREE_REVISIONS,
        revisionNotes: [],
      },
      subtotal,
      discount: discount + promoDiscount,
      promoCode: appliedPromoCode || undefined,
      promoDiscount: promoDiscount || undefined,
      shippingFee: selectedCourier.price,
      revisionFee: 0,
      total,
      payment: {
        scheme: "dp50",
        status: "unpaid",
        totalAmount: total,
        dpAmount: dpEstimate,
        paidAmount: 0,
        remainingAmount: total,
      },
      timeline: [
        {
          status: "Menunggu Eksekusi Desain",
          timestamp: now,
          note: `Sketsa (${files.length} file) & spesifikasi ${sport} diterima. Menunggu desainer Yolk membuat mockup.`,
        },
      ],
    };

    upsertOrderLocal(newOrder);
    showToast("Request Desain Terkirim!", `Order ID: ${orderId}`);
    router.push(`/pesanan?id=${encodeURIComponent(orderId)}`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      {/* Header */}
      <div className="grid grid-cols-1 items-end gap-6 border-b border-mist pb-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate">
            Yolk Custom Studio
          </p>
          <h1 className="mt-2 font-hero text-4xl font-normal uppercase leading-[0.98] tracking-[0.01em] text-ink sm:text-5xl lg:text-6xl">
            Unggah sketsa. Biarkan tim kami mengeksekusi.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate">
            Kirim sketsa tangan, screenshot referensi, atau PDF konsep jersey tim kamu. Setelah
            dikirim, desainer Yolk akan mengunggah mockup depan & belakang untuk kamu setujui
            langsung di web (gratis {MAX_FREE_REVISIONS}× revisi).
          </p>
          {baseProduct && (
            <div className="mt-4 inline-flex items-center gap-2 rounded-editorial bg-yolk-soft px-3 py-1.5 text-xs font-semibold text-ink">
              Berbasis model: {baseProduct.name}
            </div>
          )}
        </div>
        <div className="lg:col-span-4 lg:text-right">
          <button
            type="button"
            onClick={() => setSizeGuideOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-editorial border border-mist bg-surface px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-ink hover:border-ink"
          >
            <Ruler className="h-4 w-4" /> Buka Panduan Ukuran
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* LEFT COLUMN: Form Inputs */}
        <div className="space-y-10 lg:col-span-8">
          {/* 1. Upload Sketch / Reference */}
          <section className="border border-mist bg-surface p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate">
                  Langkah 01
                </p>
                <h2 className="mt-0.5 font-display text-2xl font-bold text-ink">
                  File Sketsa / Referensi Desain
                </h2>
              </div>
              <button
                type="button"
                onClick={handleUseDemoSketch}
                className="text-xs font-semibold text-ink underline underline-offset-4 hover:text-yolk-deep"
              >
                + Pakai Sketsa Contoh
              </button>
            </div>

            <label
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                processFileList(e.dataTransfer.files);
              }}
              className={`mt-5 flex cursor-pointer flex-col items-center justify-center rounded-editorial border-2 border-dashed px-6 py-10 text-center transition-colors ${
                dragging
                  ? "border-yolk bg-yolk-soft"
                  : "border-mist bg-canvas hover:border-ink"
              }`}
            >
              <Upload className="h-8 w-8 text-ink" strokeWidth={1.5} />
              <p className="mt-3 font-display text-base font-bold text-ink">
                Tarik & lepas file ke sini, atau klik untuk memilih
              </p>
              <p className="mt-1 text-xs text-slate">
                JPG, PNG, atau PDF · Minimal 1 & maksimal {MAX_FILES} file · Maks. 10 MB/file
              </p>
              <input
                type="file"
                accept="image/jpeg,image/png,application/pdf"
                multiple
                className="sr-only"
                onChange={(e) => processFileList(e.target.files)}
              />
            </label>

            {uploadError && (
              <p className="mt-3 text-xs font-semibold text-red-600">{uploadError}</p>
            )}

            {files.length > 0 && (
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {files.map((file) => (
                  <div
                    key={file.id}
                    className="group relative overflow-hidden border border-mist bg-canvas"
                  >
                    {file.type === "application/pdf" ? (
                      <div className="flex aspect-[4/3] flex-col items-center justify-center gap-2 p-4 text-center">
                        <FileText className="h-8 w-8 text-ink" />
                        <span className="line-clamp-1 text-xs font-semibold text-ink">
                          {file.name}
                        </span>
                      </div>
                    ) : (
                      <div className="aspect-[4/3] overflow-hidden">
                        <img
                          src={file.dataUrl}
                          alt={file.name}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        setFiles((prev) => prev.filter((item) => item.id !== file.id))
                      }
                      className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-ink text-white hover:bg-red-600"
                      aria-label={`Hapus ${file.name}`}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                    <div className="truncate px-2.5 py-1.5 text-[11px] text-slate">
                      {file.name}
                    </div>
                  </div>
                ))}
                {files.length < MAX_FILES && (
                  <label className="flex aspect-[4/3] cursor-pointer flex-col items-center justify-center border border-dashed border-mist bg-canvas text-slate hover:border-ink hover:text-ink">
                    <ImagePlus className="h-5 w-5" />
                    <span className="mt-1 text-[11px] font-semibold">Tambah File</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,application/pdf"
                      multiple
                      className="sr-only"
                      onChange={(e) => processFileList(e.target.files)}
                    />
                  </label>
                )}
              </div>
            )}
          </section>

          {/* 2. Jersey Specs */}
          <section className="border border-mist bg-surface p-6 sm:p-8">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate">
              Langkah 02
            </p>
            <h2 className="mt-0.5 font-display text-2xl font-bold text-ink">
              Spesifikasi Teknis Jersey
            </h2>

            {/* Sport */}
            <div className="mt-6">
              <label className="text-xs font-bold uppercase tracking-wider text-ink">
                Jenis Olahraga
              </label>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {SPORT_CATEGORIES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSport(s)}
                    className={`rounded-editorial border px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors ${
                      sport === s
                        ? "border-ink bg-ink text-white"
                        : "border-mist bg-canvas text-ink hover:border-ink"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Collar */}
            <div className="mt-6">
              <label className="text-xs font-bold uppercase tracking-wider text-ink">
                Pilihan Kerah
              </label>
              <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {COLLAR_OPTIONS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCollar(c.id)}
                    className={`rounded-editorial border p-3 text-left transition-colors ${
                      collar === c.id
                        ? "border-ink bg-yolk-soft"
                        : "border-mist bg-canvas hover:border-ink"
                    }`}
                  >
                    <p className="text-xs font-bold text-ink">{c.label}</p>
                    <p className="mt-0.5 text-[11px] text-slate">{c.note}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Fabric */}
            <div className="mt-6">
              <label className="text-xs font-bold uppercase tracking-wider text-ink">
                Jenis Bahan
              </label>
              <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {FABRICS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFabric(f.id)}
                    className={`rounded-editorial border p-4 text-left transition-colors ${
                      fabric === f.id
                        ? "border-ink bg-yolk-soft"
                        : "border-mist bg-canvas hover:border-ink"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-bold text-ink">
                        {f.name}
                      </span>
                      <span className="text-xs font-semibold text-ink">
                        {f.surcharge === 0 ? "Termasuk" : `+${formatIDR(f.surcharge)}`}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate">
                      {f.gsm} · {f.finish}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* Colors */}
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-ink">
                  Warna Dominan: <span className="font-normal text-slate">{primaryColorName}</span>
                </label>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {COLOR_SWATCHES.map((sw) => (
                    <button
                      key={sw.hex}
                      type="button"
                      onClick={() => {
                        setPrimaryColor(sw.hex);
                        setPrimaryColorName(sw.name);
                      }}
                      title={sw.name}
                      className={`h-8 w-8 rounded-full border-2 transition-transform hover:scale-110 ${
                        primaryColor === sw.hex ? "border-yolk ring-2 ring-ink" : "border-black/15"
                      }`}
                      style={{ backgroundColor: sw.hex }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-ink">
                  Warna Aksen / Trim
                </label>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {COLOR_SWATCHES.map((sw) => (
                    <button
                      key={`sec-${sw.hex}`}
                      type="button"
                      onClick={() => setSecondaryColor(sw.hex)}
                      title={sw.name}
                      className={`h-8 w-8 rounded-full border-2 transition-transform hover:scale-110 ${
                        secondaryColor === sw.hex ? "border-yolk ring-2 ring-ink" : "border-black/15"
                      }`}
                      style={{ backgroundColor: sw.hex }}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Notes */}
            <div className="mt-6">
              <label
                htmlFor="design-notes"
                className="text-xs font-bold uppercase tracking-wider text-ink"
              >
                Catatan Khusus untuk Desainer
              </label>
              <textarea
                id="design-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Contoh: Logo klub diletakkan di dada kiri, sponsor di tengah, nomor punggung font tegas ala Eropa..."
                className="mt-2 w-full rounded-editorial border border-mist bg-canvas p-3 text-sm text-ink placeholder:text-slate focus:border-ink focus:outline-none"
              />
            </div>
          </section>

          {/* 3. Team Roster */}
          <section className="border border-mist bg-surface p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate">
                  Langkah 03
                </p>
                <h2 className="mt-0.5 font-display text-2xl font-bold text-ink">
                  Jumlah & Tabel Roster Pemain
                </h2>
              </div>
              <div className="inline-flex border border-mist bg-canvas p-1">
                <button
                  type="button"
                  onClick={() => setIsTeamOrder(true)}
                  className={`inline-flex items-center gap-1.5 rounded-editorial px-3 py-1.5 text-xs font-semibold ${
                    isTeamOrder ? "bg-ink text-white" : "text-slate"
                  }`}
                >
                  <Users className="h-3.5 w-3.5" /> Pesanan Tim
                </button>
                <button
                  type="button"
                  onClick={() => setIsTeamOrder(false)}
                  className={`rounded-editorial px-3 py-1.5 text-xs font-semibold ${
                    !isTeamOrder ? "bg-ink text-white" : "text-slate"
                  }`}
                >
                  Satuan
                </button>
              </div>
            </div>

            {isTeamOrder ? (
              <div className="mt-6">
                <div className="overflow-x-auto border border-mist">
                  <table className="w-full min-w-[460px] text-left text-sm">
                    <thead className="bg-canvas text-[11px] uppercase tracking-wider text-slate">
                      <tr>
                        <th className="w-10 px-3 py-2.5">#</th>
                        <th className="px-3 py-2.5">Nama Punggung</th>
                        <th className="w-28 px-3 py-2.5">No. Punggung</th>
                        <th className="w-28 px-3 py-2.5">Ukuran</th>
                        <th className="w-12 px-3 py-2.5" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-mist">
                      {roster.map((row, idx) => (
                        <tr key={row.id}>
                          <td className="px-3 py-2 text-xs text-slate tabular-nums">
                            {idx + 1}
                          </td>
                          <td className="px-3 py-2">
                            <input
                              type="text"
                              value={row.playerName}
                              onChange={(e) =>
                                updateRosterRow(row.id, "playerName", e.target.value.toUpperCase())
                              }
                              placeholder="NAMA PEMAIN"
                              className="w-full rounded-editorial border border-mist bg-canvas px-2.5 py-1.5 text-xs font-semibold uppercase text-ink focus:border-ink focus:outline-none"
                            />
                          </td>
                          <td className="px-3 py-2">
                            <input
                              type="text"
                              value={row.number}
                              onChange={(e) =>
                                updateRosterRow(row.id, "number", e.target.value.replace(/[^0-9]/g, "").slice(0, 3))
                              }
                              placeholder="10"
                              className="w-full rounded-editorial border border-mist bg-canvas px-2.5 py-1.5 text-xs font-semibold tabular-nums text-ink focus:border-ink focus:outline-none"
                            />
                          </td>
                          <td className="px-3 py-2">
                            <select
                              value={row.size}
                              onChange={(e) =>
                                updateRosterRow(row.id, "size", e.target.value as JerseySize)
                              }
                              className="w-full rounded-editorial border border-mist bg-canvas px-2 py-1.5 text-xs font-semibold text-ink focus:border-ink focus:outline-none"
                            >
                              {SIZE_LIST.map((sz) => (
                                <option key={sz} value={sz}>
                                  {sz}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-3 py-2 text-right">
                            <button
                              type="button"
                              onClick={() => removeRosterRow(row.id)}
                              disabled={roster.length <= 1}
                              className="text-slate hover:text-red-600 disabled:opacity-30"
                              aria-label="Hapus baris"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <button
                  type="button"
                  onClick={addRosterRow}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-editorial border border-dashed border-ink px-4 py-2 text-xs font-bold uppercase tracking-wider text-ink hover:bg-yolk-soft"
                >
                  <Plus className="h-3.5 w-3.5" /> Tambah Pemain
                </button>
              </div>
            ) : (
              <div className="mt-6 flex items-center gap-4">
                <label className="text-xs font-bold uppercase tracking-wider text-ink">
                  Jumlah Jersey
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={singleQty}
                  onChange={(e) => setSingleQty(Math.max(1, Number(e.target.value) || 1))}
                  className="w-24 rounded-editorial border border-mist bg-canvas px-3 py-2 text-sm font-bold tabular-nums text-ink focus:border-ink focus:outline-none"
                />
              </div>
            )}
          </section>

          {/* 4. Contact & Courier */}
          <section className="border border-mist bg-surface p-6 sm:p-8">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate">
              Langkah 04
            </p>
            <h2 className="mt-0.5 font-display text-2xl font-bold text-ink">
              Kontak & Pengiriman
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-ink">Nama Lengkap / Kapten *</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Contoh: Bima Prasetyo"
                  className="mt-1.5 w-full rounded-editorial border border-mist bg-canvas px-3 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-ink">Nomor WhatsApp *</label>
                <input
                  type="tel"
                  required
                  value={customerWA}
                  onChange={(e) => setCustomerWA(e.target.value)}
                  placeholder="0812xxxxxxxx"
                  className="mt-1.5 w-full rounded-editorial border border-mist bg-canvas px-3 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-ink">Email (Notifikasi Mockup)</label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="mt-1.5 w-full rounded-editorial border border-mist bg-canvas px-3 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-ink">Kota Tujuan</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Jakarta Selatan"
                  className="mt-1.5 w-full rounded-editorial border border-mist bg-canvas px-3 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-ink">Alamat Lengkap</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Nama jalan, nomor, kelurahan/kecamatan"
                  className="mt-1.5 w-full rounded-editorial border border-mist bg-canvas px-3 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-5">
              <label className="text-xs font-semibold text-ink">Pilih Kurir (Simulasi Ongkir)</label>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {COURIER_OPTIONS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCourierId(c.id)}
                    className={`flex items-center justify-between rounded-editorial border px-3.5 py-2.5 text-left text-xs transition-colors ${
                      courierId === c.id
                        ? "border-ink bg-yolk-soft"
                        : "border-mist bg-canvas hover:border-ink"
                    }`}
                  >
                    <div>
                      <p className="font-bold text-ink">
                        {c.name} {c.service}
                      </p>
                      <p className="text-[11px] text-slate">{c.etd}</p>
                    </div>
                    <span className="font-bold tabular-nums text-ink">
                      {formatIDR(c.price)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN: Sticky Order Summary */}
        <aside className="lg:col-span-4">
          <div className="sticky top-28 border border-ink bg-surface p-6 shadow-sm">
            <h3 className="font-display text-xl font-bold text-ink">
              Ringkasan Custom Order
            </h3>

            {/* Live color preview chips */}
            <div className="mt-4 flex items-center gap-3 border border-mist bg-canvas p-3">
              <div className="flex -space-x-2">
                <span
                  className="h-9 w-9 rounded-full border-2 border-white shadow-sm"
                  style={{ backgroundColor: primaryColor }}
                />
                <span
                  className="h-9 w-9 rounded-full border-2 border-white shadow-sm"
                  style={{ backgroundColor: secondaryColor }}
                />
              </div>
              <div className="text-xs">
                <p className="font-bold text-ink">
                  {sport} · {collar}
                </p>
                <p className="text-slate">{fabric}</p>
              </div>
            </div>

            <dl className="mt-5 space-y-2.5 border-b border-mist pb-5 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate">Harga Satuan</dt>
                <dd className="font-semibold tabular-nums text-ink">{formatIDR(unitPrice)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate">Jumlah</dt>
                <dd className="font-semibold tabular-nums text-ink">{totalQty} pcs</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate">Subtotal</dt>
                <dd className="tabular-nums text-ink">{formatIDR(subtotal)}</dd>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <dt>Diskon Grosir ({Math.round(discountRate * 100)}%)</dt>
                  <dd className="font-semibold tabular-nums">-{formatIDR(discount)}</dd>
                </div>
              )}
              {promoDiscount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <dt>Promo ({appliedPromoCode})</dt>
                  <dd className="font-semibold tabular-nums">-{formatIDR(promoDiscount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-slate">Ongkir ({selectedCourier.name})</dt>
                <dd className="tabular-nums text-ink">{formatIDR(selectedCourier.price)}</dd>
              </div>
            </dl>

            {/* Promo code input */}
            <div className="mt-4 border-b border-mist pb-4">
              <label className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-ink">
                <Tag className="h-3 w-3" /> Kode Promo / Penawaran
              </label>
              <div className="mt-1.5 flex gap-2">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                  placeholder="YOLKWELCOME"
                  className="flex-1 rounded-editorial border border-mist bg-canvas px-2.5 py-1.5 font-mono text-xs font-semibold uppercase text-ink focus:border-ink focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  className="rounded-editorial bg-ink px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white hover:bg-yolk hover:text-ink"
                >
                  Pakai
                </button>
              </div>
              {promoError && (
                <p className="mt-1 text-[11px] font-semibold text-red-600">{promoError}</p>
              )}
              {appliedPromoCode && promoResult.valid && (
                <p className="mt-1 text-[11px] font-semibold text-emerald-700">
                  Promo {appliedPromoCode} aktif (−{formatIDR(promoDiscount)})
                </p>
              )}
            </div>

            <div className="mt-4 flex items-baseline justify-between">
              <span className="font-display text-base font-bold text-ink">Estimasi Total</span>
              <span className="font-display text-2xl font-bold tabular-nums text-ink">
                {formatIDR(total)}
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between bg-yolk-soft px-3 py-2 text-xs">
              <span className="font-medium text-ink">Opsi DP 50% (setelah acc desain)</span>
              <span className="font-bold tabular-nums text-ink">{formatIDR(dpEstimate)}</span>
            </div>

            <ul className="mt-5 space-y-1.5 text-[11px] text-slate">
              <li>• Belum perlu bayar sekarang — bayar setelah mockup disetujui.</li>
              <li>• Gratis hingga {MAX_FREE_REVISIONS}× revisi desain studio.</li>
              <li>• Dukung QRIS, BCA/Mandiri/BNI/BRI VA & Transfer Bank.</li>
            </ul>

            {formError && (
              <p className="mt-4 rounded-editorial bg-red-50 p-3 text-xs font-semibold text-red-700">
                {formError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-editorial bg-ink py-4 text-xs font-bold uppercase tracking-widest text-white transition-colors hover:bg-yolk hover:text-ink disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Mengirim Request...
                </>
              ) : (
                <>
                  Kirim Sketsa & Buat Tiket
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            <p className="mt-3 text-center text-[11px] text-slate">
              Ingin lihat contoh alur review?{" "}
              <Link href="/pesanan?id=YLK-2026-002" className="font-semibold text-ink underline">
                Buka YLK-2026-002
              </Link>
            </p>
          </div>
        </aside>
      </form>

      <SizeGuideModal open={sizeGuideOpen} onClose={() => setSizeGuideOpen(false)} />
    </div>
  );
}

export default function CustomOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-slate">
          Memuat Custom Studio...
        </div>
      }
    >
      <CustomOrderContent />
    </Suspense>
  );
}
