"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Download,
  ExternalLink,
  Gift,
  Loader2,
  Palette,
  Plus,
  RefreshCw,
  Tag,
  Trash2,
  Truck,
  Upload,
  Users,
} from "lucide-react";
import { useYolkStore } from "@/components/YolkStoreProvider";
import { assetPath, formatDateID, formatIDR, STATUS_BADGE_STYLES } from "@/lib/format";
import { Order, OrderStatus } from "@/types/yolk";

const PRESET_MOCKUPS = [
  { label: "Nocturne Futsal (Hitam)", url: assetPath("/images/jersey-futsal-black.jpg") },
  { label: "Architect Football (Putih)", url: assetPath("/images/jersey-football-white.jpg") },
  { label: "Signal Basket (Amber)", url: assetPath("/images/jersey-basket-amber.jpg") },
  { label: "Vector Esport (Slate)", url: assetPath("/images/jersey-esport-slate.jpg") },
  { label: "Back On-Model (09)", url: assetPath("/images/jersey-onmodel-back.jpg") },
];

export default function AdminDashboardPage() {
  const {
    orders,
    refreshOrders,
    upsertOrderLocal,
    members,
    offers,
    createOffer,
    toggleOfferActive,
    deleteOffer,
    showToast,
  } = useYolkStore();

  const [activeTab, setActiveTab] = useState<"orders" | "members">("orders");
  const [filter, setFilter] = useState<"all" | "design" | "review" | "production">("all");
  const [selectedId, setSelectedId] = useState<string>(orders[0]?.id || "");
  const [mockupFront, setMockupFront] = useState(assetPath("/images/jersey-futsal-black.jpg"));
  const [mockupBack, setMockupBack] = useState(assetPath("/images/jersey-onmodel-back.jpg"));
  const [trackingInput, setTrackingInput] = useState("");
  const [busy, setBusy] = useState(false);

  // Offer creator state
  const [offerTarget, setOfferTarget] = useState<string>("all");
  const [offerCode, setOfferCode] = useState("");
  const [offerTitle, setOfferTitle] = useState("");
  const [offerDesc, setOfferDesc] = useState("");
  const [offerType, setOfferType] = useState<"percent" | "fixed">("percent");
  const [offerValue, setOfferValue] = useState<number>(15);

  const memberList = useMemo(
    () => members.filter((m) => m.role !== "admin"),
    [members]
  );
  const onlineMembersCount = useMemo(
    () => memberList.filter((m) => m.isLoggedIn).length,
    [memberList]
  );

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

  const handleFileToState = (file: File | undefined, setter: (url: string) => void) => {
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
    if (!selectedOrder || !selectedOrder.customSpec) return;
    setBusy(true);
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
    setBusy(false);
    showToast(
      "Mockup terkirim ke pembeli",
      `Status ${selectedOrder.id} berubah menjadi Review Desain.`
    );
  };

  const handleUpdateStatus = async (status: OrderStatus) => {
    if (!selectedOrder) return;
    setBusy(true);
    const tracking = trackingInput.trim() || selectedOrder.trackingNumber;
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
    setBusy(false);
    showToast("Status diperbarui", `${selectedOrder.id} → ${status}`);
  };

  const handleRandomCode = () => {
    const suffix = Math.floor(10 + Math.random() * 89);
    setOfferCode(`YOLKVIP${suffix}`);
  };

  const handleCreateOffer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!offerCode.trim() || !offerTitle.trim() || offerValue <= 0) return;
    createOffer({
      code: offerCode.trim().toUpperCase(),
      title: offerTitle.trim(),
      description:
        offerDesc.trim() ||
        "Penawaran eksklusif langsung dari Studio Admin Yolk.",
      discountType: offerType,
      discountValue: offerValue,
      targetMemberId: offerTarget,
    });
    setOfferCode("");
    setOfferTitle("");
    setOfferDesc("");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <div className="flex flex-col justify-between gap-4 border-b border-mist pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate">
            Internal Operations
          </p>
          <h1 className="mt-1 font-hero text-4xl font-normal uppercase leading-none tracking-[0.01em] text-ink sm:text-5xl">
            Yolk Studio Admin.
          </h1>
          <p className="mt-1 text-sm text-slate">
            Kelola pesanan custom, pantau member yang sedang login, dan kirim penawaran promo
            secara personal.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex border border-ink bg-surface p-1">
            <button
              type="button"
              onClick={() => setActiveTab("orders")}
              className={`rounded-editorial px-4 py-2 text-xs font-bold uppercase tracking-wider ${
                activeTab === "orders" ? "bg-ink text-white" : "text-slate hover:text-ink"
              }`}
            >
              Pesanan ({orders.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("members")}
              className={`inline-flex items-center gap-1.5 rounded-editorial px-4 py-2 text-xs font-bold uppercase tracking-wider ${
                activeTab === "members" ? "bg-ink text-white" : "text-slate hover:text-ink"
              }`}
            >
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Member & Penawaran ({onlineMembersCount} Online)
            </button>
          </div>
          <button
            type="button"
            onClick={refreshOrders}
            className="inline-flex h-10 w-10 items-center justify-center rounded-editorial border border-mist bg-surface text-ink hover:border-ink"
            aria-label="Muat ulang"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {activeTab === "members" ? (
        <div className="mt-8 space-y-8">
          {/* Member KPIs */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="border border-mist bg-surface p-5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate">
                Total Member Terdaftar
              </p>
              <p className="mt-2 font-display text-3xl font-bold tabular-nums text-ink">
                {memberList.length}
              </p>
            </div>
            <div className="border border-emerald-300 bg-emerald-50 p-5">
              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-900">
                <span className="h-2 w-2 rounded-full bg-emerald-600" />
                Sedang Login (Online)
              </p>
              <p className="mt-2 font-display text-3xl font-bold tabular-nums text-emerald-900">
                {onlineMembersCount}
              </p>
            </div>
            <div className="border border-amber-300 bg-yolk-soft p-5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-ink">
                Penawaran Aktif
              </p>
              <p className="mt-2 font-display text-3xl font-bold tabular-nums text-ink">
                {offers.filter((o) => o.isActive).length}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Members Table */}
            <div className="lg:col-span-7">
              <div className="border border-mist bg-surface p-6">
                <div className="flex items-center gap-2 border-b border-mist pb-4">
                  <Users className="h-5 w-5 text-ink" />
                  <h2 className="font-display text-xl font-bold text-ink">
                    Daftar Member & Status Login
                  </h2>
                </div>

                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[540px] text-left text-xs">
                    <thead className="bg-canvas uppercase tracking-wider text-slate">
                      <tr>
                        <th className="px-3 py-2.5">Member</th>
                        <th className="px-3 py-2.5">Status</th>
                        <th className="px-3 py-2.5">Tier</th>
                        <th className="px-3 py-2.5">Login Terakhir</th>
                        <th className="px-3 py-2.5 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-mist">
                      {memberList.map((m) => (
                        <tr key={m.id} className="hover:bg-canvas/70">
                          <td className="px-3 py-3">
                            <p className="font-bold text-ink">{m.name}</p>
                            <p className="text-[11px] text-slate">
                              {m.email}
                              {m.teamName ? ` · ${m.teamName}` : ""}
                            </p>
                          </td>
                          <td className="px-3 py-3">
                            {m.isLoggedIn ? (
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                                Online
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-mist px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate">
                                Offline
                              </span>
                            )}
                          </td>
                          <td className="px-3 py-3 font-semibold text-ink">{m.tier}</td>
                          <td className="px-3 py-3 text-slate">
                            {formatDateID(m.lastLoginAt)}
                          </td>
                          <td className="px-3 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => {
                                setOfferTarget(m.id);
                                setOfferTitle(
                                  `Penawaran Spesial untuk ${m.name.split(" ")[0]}`
                                );
                                if (!offerCode) {
                                  setOfferCode(
                                    `${m.name
                                      .split(" ")[0]
                                      .toUpperCase()
                                      .slice(0, 6)}15`
                                  );
                                }
                              }}
                              className="inline-flex items-center gap-1 rounded-editorial border border-ink bg-white px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-ink hover:bg-yolk"
                            >
                              <Gift className="h-3 w-3" /> Beri Promo
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Active Offers List */}
              <div className="mt-6 border border-mist bg-surface p-6">
                <div className="flex items-center gap-2 border-b border-mist pb-4">
                  <Tag className="h-5 w-5 text-ink" />
                  <h2 className="font-display text-xl font-bold text-ink">
                    Daftar Penawaran ({offers.length})
                  </h2>
                </div>
                <div className="mt-4 space-y-3">
                  {offers.map((offer) => {
                    const targetLabel =
                      offer.targetMemberId === "all"
                        ? "Semua Member"
                        : members.find((m) => m.id === offer.targetMemberId)?.name ||
                          "Member";
                    return (
                      <div
                        key={offer.id}
                        className={`flex flex-col justify-between gap-3 border p-4 sm:flex-row sm:items-center ${
                          offer.isActive
                            ? "border-mist bg-canvas"
                            : "border-mist bg-canvas/40 opacity-60"
                        }`}
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-editorial bg-ink px-2 py-0.5 font-mono text-xs font-bold text-yolk">
                              {offer.code}
                            </span>
                            <span className="text-xs font-bold text-ink">
                              {offer.discountType === "percent"
                                ? `-${offer.discountValue}%`
                                : `-${formatIDR(offer.discountValue)}`}
                            </span>
                            <span className="rounded-editorial bg-white px-2 py-0.5 text-[10px] font-semibold text-slate">
                              Target: {targetLabel}
                            </span>
                          </div>
                          <p className="mt-1 text-sm font-semibold text-ink">
                            {offer.title}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => toggleOfferActive(offer.id)}
                            className={`rounded-editorial border px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider ${
                              offer.isActive
                                ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                                : "border-mist bg-white text-slate"
                            }`}
                          >
                            {offer.isActive ? "Aktif" : "Nonaktif"}
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteOffer(offer.id)}
                            className="flex h-8 w-8 items-center justify-center text-slate hover:text-red-600"
                            aria-label="Hapus penawaran"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Create Offer Form */}
            <aside className="lg:col-span-5">
              <form
                onSubmit={handleCreateOffer}
                className="sticky top-28 border border-ink bg-surface p-6"
              >
                <div className="flex items-center gap-2 border-b border-mist pb-4">
                  <Gift className="h-5 w-5 text-ink" />
                  <h2 className="font-display text-xl font-bold text-ink">
                    Buat & Kirim Penawaran
                  </h2>
                </div>

                <div className="mt-5 space-y-4">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-ink">
                      Target Penerima
                    </label>
                    <select
                      value={offerTarget}
                      onChange={(e) => setOfferTarget(e.target.value)}
                      className="mt-1.5 w-full rounded-editorial border border-mist bg-canvas px-3 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
                    >
                      <option value="all">Semua Member</option>
                      {memberList.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.isLoggedIn ? "● " : ""}
                          {m.name} ({m.teamName || m.email})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold uppercase tracking-wider text-ink">
                        Kode Promo *
                      </label>
                      <button
                        type="button"
                        onClick={handleRandomCode}
                        className="text-[11px] font-semibold text-ink underline hover:text-yolk-deep"
                      >
                        Acak Kode
                      </button>
                    </div>
                    <input
                      type="text"
                      required
                      value={offerCode}
                      onChange={(e) => setOfferCode(e.target.value.toUpperCase())}
                      placeholder="Contoh: YOLKHEMAT15"
                      className="mt-1.5 w-full rounded-editorial border border-mist bg-canvas px-3 py-2.5 font-mono text-sm font-bold uppercase text-ink focus:border-ink focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-ink">
                      Judul Penawaran *
                    </label>
                    <input
                      type="text"
                      required
                      value={offerTitle}
                      onChange={(e) => setOfferTitle(e.target.value)}
                      placeholder="Diskon 15% Spesial Akhir Tahun"
                      className="mt-1.5 w-full rounded-editorial border border-mist bg-canvas px-3 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-ink">
                        Jenis Diskon
                      </label>
                      <select
                        value={offerType}
                        onChange={(e) =>
                          setOfferType(e.target.value as "percent" | "fixed")
                        }
                        className="mt-1.5 w-full rounded-editorial border border-mist bg-canvas px-3 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
                      >
                        <option value="percent">Persentase (%)</option>
                        <option value="fixed">Nominal (Rp)</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-ink">
                        Nilai *
                      </label>
                      <input
                        type="number"
                        required
                        min={1}
                        max={offerType === "percent" ? 90 : 5000000}
                        value={offerValue}
                        onChange={(e) => setOfferValue(Number(e.target.value) || 0)}
                        className="mt-1.5 w-full rounded-editorial border border-mist bg-canvas px-3 py-2.5 text-sm font-bold tabular-nums text-ink focus:border-ink focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-ink">
                      Deskripsi Singkat
                    </label>
                    <textarea
                      rows={2}
                      value={offerDesc}
                      onChange={(e) => setOfferDesc(e.target.value)}
                      placeholder="Pesan promo yang tampil di halaman akun member..."
                      className="mt-1.5 w-full rounded-editorial border border-mist bg-canvas p-3 text-sm text-ink focus:border-ink focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="flex w-full items-center justify-center gap-2 rounded-editorial bg-yolk py-3.5 text-xs font-bold uppercase tracking-widest text-ink hover:bg-yolk-bright"
                  >
                    <Plus className="h-4 w-4" /> Terbitkan Penawaran
                  </button>
                </div>
              </form>
            </aside>
          </div>
        </div>
      ) : (
        <>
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
                      href={`/pesanan?id=${encodeURIComponent(selectedOrder.id)}`}
                      className="inline-flex items-center gap-1.5 rounded-editorial border border-ink px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-ink hover:bg-ink hover:text-white"
                    >
                      Halaman Pembeli <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  </div>

                  {selectedOrder.type === "custom" && selectedOrder.customSpec && (
                    <>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="border border-mist bg-canvas p-4">
                          <p className="text-xs font-bold uppercase tracking-wider text-slate">
                            Sketsa dari Pembeli (
                            {selectedOrder.customSpec.referenceFiles.length})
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
                        className="flex-1 rounded-editorial border border-mist bg-white px-3 py-2 font-mono text-xs text-ink focus:border-ink focus:outline-none"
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
        </>
      )}
    </div>
  );
}
