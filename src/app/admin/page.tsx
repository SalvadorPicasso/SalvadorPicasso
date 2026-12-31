"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Download,
  ExternalLink,
  Loader2,
  Palette,
  RefreshCw,
  Truck,
  Upload,
} from "lucide-react";
import { useYolkStore } from "@/components/YolkStoreProvider";
import { formatDateID, formatIDR, STATUS_BADGE_STYLES } from "@/lib/format";
import { Order, OrderStatus } from "@/types/yolk";

const PRESET_MOCKUPS = [
  { label: "Nocturne Futsal (Hitam)", url: "/images/jersey-futsal-black.jpg" },
  { label: "Architect Football (Putih)", url: "/images/jersey-football-white.jpg" },
  { label: "Signal Basket (Amber)", url: "/images/jersey-basket-amber.jpg" },
  { label: "Vector Esport (Slate)", url: "/images/jersey-esport-slate.jpg" },
  { label: "Back On-Model (09)", url: "/images/jersey-onmodel-back.jpg" },
];

export default function AdminDashboardPage() {
  const { orders, refreshOrders, upsertOrderLocal, showToast } = useYolkStore();
  const [filter, setFilter] = useState<"all" | "design" | "review" | "production">("all");
  const [selectedId, setSelectedId] = useState<string>(orders[0]?.id || "");
  const [mockupFront, setMockupFront] = useState("/images/jersey-futsal-black.jpg");
  const [mockupBack, setMockupBack] = useState("/images/jersey-onmodel-back.jpg");
  const [trackingInput, setTrackingInput] = useState("");
  const [busy, setBusy] = useState(false);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (filter === "design") {
        return o.status === "Menunggu Eksekusi Desain" || o.status === "Revisi";
      }
      if (filter === "review") return o.status === "Review Desain";
      if (filter === "production") {
        return o.status === "Produksi" || o.status === "Pengiriman" || o.status === "Selesai";
      }
      return true;
    });
  }, [orders, filter]);

  const selectedOrder =
    orders.find((o) => o.id === selectedId) || filteredOrders[0] || orders[0];

  // KPI Metrics (aligned with PRD Section 7)
  const kpis = useMemo(() => {
    const waitingMockup = orders.filter(
      (o) => o.status === "Menunggu Eksekusi Desain" || o.status === "Revisi"
    ).length;
    const paidCount = orders.filter(
      (o) => o.payment.status === "paid" || o.payment.status === "dp_paid"
    ).length;
    const payableCount = Math.max(
      1,
      orders.filter((o) => o.status !== "Menunggu Eksekusi Desain").length
    );
    const successRate = Math.min(100, Math.round((paidCount / payableCount) * 100));
    const revenue = orders.reduce((s, o) => s + o.payment.paidAmount, 0);
    return { waitingMockup, successRate, revenue, totalOrders: orders.length };
  }, [orders]);

  const handleFileToState = (
    file: File | undefined,
    setter: (url: string) => void
  ) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setter(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleExportRosterCsv = (order: Order) => {
    if (!order.customSpec || order.customSpec.roster.length === 0) return;
    const header = "No,Nama Punggung,Nomor Punggung,Ukuran\n";
    const rows = order.customSpec.roster
      .map((r, i) => `${i + 1},"${r.playerName}",${r.number},${r.size}`)
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `roster-${order.id}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Roster diunduh", `File roster-${order.id}.csv siap dipakai produksi.`);
  };

  const handleUploadMockup = async () => {
    if (!selectedOrder) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(selectedOrder.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "upload_mockup",
          mockupFrontUrl: mockupFront,
          mockupBackUrl: mockupBack,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { order: Order };
        upsertOrderLocal(data.order);
      } else {
        throw new Error("fallback");
      }
    } catch {
      if (selectedOrder.customSpec) {
        const now = new Date().toISOString();
        upsertOrderLocal({
          ...selectedOrder,
          status: "Review Desain",
          updatedAt: now,
          customSpec: {
            ...selectedOrder.customSpec,
            mockupFrontUrl: mockupFront,
            mockupBackUrl: mockupBack,
            mockupUpdatedAt: now,
          },
          timeline: [
            ...selectedOrder.timeline,
            {
              status: "Review Desain",
              timestamp: now,
              note: "Desainer Yolk mengunggah mockup depan & belakang terbaru.",
            },
          ],
        });
      }
    } finally {
      setBusy(false);
      showToast(
        "Mockup terkirim ke pembeli",
        `Status ${selectedOrder.id} berubah menjadi Review Desain.`
      );
    }
  };

  const handleUpdateStatus = async (status: OrderStatus) => {
    if (!selectedOrder) return;
    setBusy(true);
    const tracking = trackingInput.trim() || selectedOrder.trackingNumber;
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(selectedOrder.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_status",
          status,
          trackingNumber: tracking,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { order: Order };
        upsertOrderLocal(data.order);
      } else {
        throw new Error("fallback");
      }
    } catch {
      const now = new Date().toISOString();
      upsertOrderLocal({
        ...selectedOrder,
        status,
        trackingNumber: tracking,
        updatedAt: now,
        timeline: [
          ...selectedOrder.timeline,
          {
            status,
            timestamp: now,
            note: tracking
              ? `Status diperbarui ke ${status} (Resi: ${tracking}).`
              : `Status diperbarui menjadi ${status}.`,
          },
        ],
      });
    } finally {
      setBusy(false);
      showToast("Status diperbarui", `${selectedOrder.id} → ${status}`);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <div className="flex flex-col justify-between gap-4 border-b border-mist pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate">
            Internal Operations
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tightest text-ink sm:text-4xl">
            Yolk Studio Admin.
          </h1>
          <p className="mt-1 text-sm text-slate">
            Kelola sketsa masuk, unggah mockup depan/belakang, unduh roster CSV, dan perbarui
            status produksi & resi.
          </p>
        </div>
        <button
          type="button"
          onClick={refreshOrders}
          className="inline-flex w-fit items-center gap-2 rounded-editorial border border-mist bg-surface px-4 py-2 text-xs font-bold uppercase tracking-wider text-ink hover:border-ink"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Muat Ulang
        </button>
      </div>

      {/* KPI Strip */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="border border-mist bg-surface p-5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate">
            Total Pesanan
          </p>
          <p className="mt-2 font-display text-3xl font-bold tabular-nums text-ink">
            {kpis.totalOrders}
          </p>
        </div>
        <div className="border border-amber-300 bg-yolk-soft p-5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-ink">
            Antrean Mockup / Revisi
          </p>
          <p className="mt-2 font-display text-3xl font-bold tabular-nums text-ink">
            {kpis.waitingMockup}
          </p>
        </div>
        <div className="border border-mist bg-surface p-5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate">
            Payment Success Rate
          </p>
          <p className="mt-2 font-display text-3xl font-bold tabular-nums text-emerald-700">
            {kpis.successRate}%
          </p>
        </div>
        <div className="border border-mist bg-surface p-5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate">
            Dana Terverifikasi
          </p>
          <p className="mt-2 font-display text-2xl font-bold tabular-nums text-ink">
            {formatIDR(kpis.revenue)}
          </p>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="mt-8 flex flex-wrap gap-2">
        {[
          { id: "all", label: "Semua Pesanan" },
          { id: "design", label: "Perlu Mockup / Revisi" },
          { id: "review", label: "Review Pembeli" },
          { id: "production", label: "Produksi & Kirim" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id as typeof filter)}
            className={`rounded-editorial border px-4 py-2 text-xs font-bold uppercase tracking-wider ${
              filter === tab.id
                ? "border-ink bg-ink text-white"
                : "border-mist bg-surface text-slate hover:border-ink hover:text-ink"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Split View: List & Inspector */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Orders List */}
        <div className="space-y-3 lg:col-span-5">
          {filteredOrders.map((order) => {
            const active = selectedOrder?.id === order.id;
            return (
              <button
                key={order.id}
                type="button"
                onClick={() => {
                  setSelectedId(order.id);
                  setTrackingInput(order.trackingNumber || "");
                }}
                className={`w-full border p-4 text-left transition-colors ${
                  active
                    ? "border-ink bg-surface ring-1 ring-ink"
                    : "border-mist bg-surface hover:border-ink"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-sm font-bold text-ink">{order.id}</span>
                  <span
                    className={`rounded-editorial border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                      STATUS_BADGE_STYLES[order.status]
                    }`}
                  >
                    {order.status}
                  </span>
                </div>
                <p className="mt-1.5 text-sm font-semibold text-ink">
                  {order.customer.name}
                </p>
                <div className="mt-1 flex items-center justify-between text-xs text-slate">
                  <span>
                    {order.type === "custom" ? "Custom" : "Ready Stock"} ·{" "}
                    {formatDateID(order.updatedAt)}
                  </span>
                  <span className="font-bold tabular-nums text-ink">
                    {formatIDR(order.total)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Order Inspector */}
        <div className="lg:col-span-7">
          {selectedOrder ? (
            <div className="space-y-6 border border-ink bg-surface p-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-mist pb-4">
                <div>
                  <h2 className="font-mono text-xl font-bold text-ink">
                    {selectedOrder.id}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate">
                    {selectedOrder.customer.name} · {selectedOrder.customer.whatsapp} ·{" "}
                    {selectedOrder.customer.city}
                  </p>
                </div>
                <Link
                  href={`/pesanan/${selectedOrder.id}`}
                  className="inline-flex items-center gap-1.5 rounded-editorial border border-ink px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-ink hover:bg-ink hover:text-white"
                >
                  Halaman Pembeli <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </div>

              {/* Custom order tools */}
              {selectedOrder.type === "custom" && selectedOrder.customSpec && (
                <>
                  {/* Reference files & Roster CSV */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="border border-mist bg-canvas p-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate">
                        Sketsa dari Pembeli ({selectedOrder.customSpec.referenceFiles.length})
                      </p>
                      <div className="mt-2 flex gap-2 overflow-x-auto">
                        {selectedOrder.customSpec.referenceFiles.map((file) => (
                          <a
                            key={file.id}
                            href={file.dataUrl}
                            download={file.name}
                            className="shrink-0 overflow-hidden border border-mist bg-white"
                            title={`Unduh ${file.name}`}
                          >
                            <img
                              src={file.dataUrl}
                              alt={file.name}
                              className="h-16 w-20 object-cover"
                            />
                          </a>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-col justify-between border border-mist bg-canvas p-4">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-slate">
                          Data Roster Pemain
                        </p>
                        <p className="mt-1 text-sm font-bold text-ink">
                          {selectedOrder.customSpec.roster.length} pemain tercatat
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleExportRosterCsv(selectedOrder)}
                        disabled={selectedOrder.customSpec.roster.length === 0}
                        className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-editorial bg-ink px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-white hover:bg-yolk hover:text-ink disabled:opacity-40"
                      >
                        <Download className="h-3.5 w-3.5" /> Unduh CSV Roster
                      </button>
                    </div>
                  </div>

                  {/* Revision notes if any */}
                  {selectedOrder.customSpec.revisionNotes.length > 0 && (
                    <div className="border border-orange-300 bg-orange-50 p-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-orange-950">
                        Catatan Revisi Terbaru
                      </p>
                      <p className="mt-1 text-sm text-orange-900">
                        &ldquo;
                        {
                          selectedOrder.customSpec.revisionNotes[
                            selectedOrder.customSpec.revisionNotes.length - 1
                          ].comment
                        }
                        &rdquo;
                      </p>
                    </div>
                  )}

                  {/* Upload Mockup Section */}
                  <div className="border border-mist bg-canvas p-5">
                    <div className="flex items-center gap-2">
                      <Palette className="h-4 w-4 text-ink" />
                      <h3 className="font-display text-base font-bold text-ink">
                        Unggah Mockup ke Pembeli
                      </h3>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="text-[11px] font-bold uppercase text-slate">
                          Mockup Depan
                        </label>
                        <div className="mt-1.5 overflow-hidden border border-mist bg-[#F2F2EF]">
                          <img
                            src={mockupFront}
                            alt="Preview Depan"
                            className="aspect-[4/3] w-full object-contain p-2"
                          />
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          <label className="inline-flex cursor-pointer items-center gap-1 rounded-editorial border border-ink bg-white px-2.5 py-1 text-[11px] font-semibold text-ink hover:bg-yolk-soft">
                            <Upload className="h-3 w-3" /> Upload File
                            <input
                              type="file"
                              accept="image/*"
                              className="sr-only"
                              onChange={(e) =>
                                handleFileToState(e.target.files?.[0], setMockupFront)
                              }
                            />
                          </label>
                          <select
                            value={mockupFront}
                            onChange={(e) => setMockupFront(e.target.value)}
                            className="rounded-editorial border border-mist bg-white px-2 py-1 text-[11px]"
                          >
                            {PRESET_MOCKUPS.map((m) => (
                              <option key={m.url} value={m.url}>
                                {m.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="text-[11px] font-bold uppercase text-slate">
                          Mockup Belakang
                        </label>
                        <div className="mt-1.5 overflow-hidden border border-mist bg-[#F2F2EF]">
                          <img
                            src={mockupBack}
                            alt="Preview Belakang"
                            className="aspect-[4/3] w-full object-contain p-2"
                          />
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          <label className="inline-flex cursor-pointer items-center gap-1 rounded-editorial border border-ink bg-white px-2.5 py-1 text-[11px] font-semibold text-ink hover:bg-yolk-soft">
                            <Upload className="h-3 w-3" /> Upload File
                            <input
                              type="file"
                              accept="image/*"
                              className="sr-only"
                              onChange={(e) =>
                                handleFileToState(e.target.files?.[0], setMockupBack)
                              }
                            />
                          </label>
                          <select
                            value={mockupBack}
                            onChange={(e) => setMockupBack(e.target.value)}
                            className="rounded-editorial border border-mist bg-white px-2 py-1 text-[11px]"
                          >
                            {PRESET_MOCKUPS.map((m) => (
                              <option key={m.url} value={m.url}>
                                {m.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleUploadMockup}
                      disabled={busy}
                      className="mt-4 flex w-full items-center justify-center gap-2 rounded-editorial bg-yolk py-3 text-xs font-bold uppercase tracking-widest text-ink hover:bg-yolk-bright"
                    >
                      {busy ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <CheckCircle2 className="h-4 w-4" />
                      )}
                      Kirim Mockup & Minta Persetujuan Pembeli
                    </button>
                  </div>
                </>
              )}

              {/* Production & Shipping Update */}
              <div className="border border-mist bg-canvas p-5">
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-ink" />
                  <h3 className="font-display text-base font-bold text-ink">
                    Update Status Produksi & Pengiriman
                  </h3>
                </div>
                <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                  <input
                    type="text"
                    value={trackingInput}
                    onChange={(e) => setTrackingInput(e.target.value)}
                    placeholder="Nomor resi (opsional, mis: JNE88291044)"
                    className="flex-1 rounded-editorial border border-mist bg-white px-3 py-2 text-xs font-mono text-ink focus:border-ink focus:outline-none"
                  />
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {(["Produksi", "Pengiriman", "Selesai"] as OrderStatus[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => handleUpdateStatus(st)}
                      disabled={busy}
                      className="rounded-editorial border border-ink bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-ink hover:bg-ink hover:text-white"
                    >
                      Tandai {st}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="border border-dashed border-mist bg-surface p-12 text-center text-sm text-slate">
              Pilih pesanan dari daftar di sebelah kiri.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
