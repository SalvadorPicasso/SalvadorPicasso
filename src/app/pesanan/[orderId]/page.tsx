"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  MessageSquareWarning,
  Palette,
  Truck,
} from "lucide-react";
import { PaymentPanel } from "@/components/PaymentPanel";
import { useYolkStore } from "@/components/YolkStoreProvider";
import {
  EXTRA_REVISION_FEE,
  formatDateID,
  formatIDR,
  STATUS_BADGE_STYLES,
} from "@/lib/format";
import { Order, OrderStatus } from "@/types/yolk";

const CUSTOM_STAGES: OrderStatus[] = [
  "Menunggu Eksekusi Desain",
  "Review Desain",
  "Menunggu Pembayaran",
  "Produksi",
  "Pengiriman",
];

const READY_STAGES: OrderStatus[] = [
  "Menunggu Pembayaran",
  "Produksi",
  "Pengiriman",
];

function getStageIndex(order: Order): number {
  const list = order.type === "custom" ? CUSTOM_STAGES : READY_STAGES;
  if (order.status === "Revisi") return 1;
  if (order.status === "Disetujui") return 2;
  if (order.status === "Selesai") return list.length - 1;
  const idx = list.indexOf(order.status);
  return idx === -1 ? 0 : idx;
}

export default function OrderDetailPage() {
  const params = useParams<{ orderId: string }>();
  const orderId = decodeURIComponent(params.orderId || "");
  const { findOrder, upsertOrderLocal, showToast } = useYolkStore();

  const [order, setOrder] = useState<Order | undefined>(() => findOrder(orderId));
  const [loading, setLoading] = useState(!order);
  const [mockupSide, setMockupSide] = useState<"front" | "back">("front");
  const [showRevisionForm, setShowRevisionForm] = useState(false);
  const [revisionComment, setRevisionComment] = useState("");
  const [busyAction, setBusyAction] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchFresh = async () => {
      try {
        const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}`, {
          cache: "no-store",
        });
        if (res.ok) {
          const data = (await res.json()) as { order: Order };
          if (active) {
            setOrder(data.order);
            upsertOrderLocal(data.order);
          }
        } else {
          const local = findOrder(orderId);
          if (active) setOrder(local);
        }
      } catch {
        const local = findOrder(orderId);
        if (active) setOrder(local);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchFresh();
    return () => {
      active = false;
    };
  }, [orderId, findOrder, upsertOrderLocal]);

  const handleOrderUpdated = (updated: Order) => {
    setOrder(updated);
    upsertOrderLocal(updated);
  };

  const handleApproveDesign = async () => {
    if (!order) return;
    setBusyAction(true);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(order.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "approve_design" }),
      });
      if (res.ok) {
        const data = (await res.json()) as { order: Order };
        handleOrderUpdated(data.order);
      } else {
        throw new Error("fallback");
      }
    } catch {
      const now = new Date().toISOString();
      handleOrderUpdated({
        ...order,
        status: "Menunggu Pembayaran",
        updatedAt: now,
        timeline: [
          ...order.timeline,
          {
            status: "Disetujui",
            timestamp: now,
            note: "Desain disetujui pembeli.",
          },
          {
            status: "Menunggu Pembayaran",
            timestamp: now,
            note: "Lanjutkan pembayaran DP 50% atau lunas.",
          },
        ],
      });
    } finally {
      setBusyAction(false);
      showToast("Desain disetujui!", "Silakan selesaikan pembayaran untuk memulai produksi.");
    }
  };

  const handleRequestRevision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!order || !order.customSpec || !revisionComment.trim()) return;
    setBusyAction(true);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(order.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "request_revision",
          comment: revisionComment.trim(),
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { order: Order };
        handleOrderUpdated(data.order);
      } else {
        throw new Error("fallback");
      }
    } catch {
      const now = new Date().toISOString();
      const nextRound = order.customSpec.revisionCount + 1;
      const isPaidExtra = nextRound > order.customSpec.maxFreeRevisions;
      const added = isPaidExtra ? EXTRA_REVISION_FEE : 0;
      const nextTotal = order.total + added;
      handleOrderUpdated({
        ...order,
        status: "Revisi",
        updatedAt: now,
        revisionFee: order.revisionFee + added,
        total: nextTotal,
        payment: {
          ...order.payment,
          totalAmount: nextTotal,
          dpAmount: Math.round(nextTotal * 0.5),
          remainingAmount: nextTotal - order.payment.paidAmount,
        },
        customSpec: {
          ...order.customSpec,
          revisionCount: nextRound,
          revisionNotes: [
            ...order.customSpec.revisionNotes,
            {
              id: `rev-${Date.now()}`,
              round: nextRound,
              comment: revisionComment.trim(),
              createdAt: now,
              author: "buyer",
              isPaidExtra,
            },
          ],
        },
        timeline: [
          ...order.timeline,
          {
            status: "Revisi",
            timestamp: now,
            note: `Revisi #${nextRound}: "${revisionComment.trim()}"`,
          },
        ],
      });
    } finally {
      setBusyAction(false);
      setRevisionComment("");
      setShowRevisionForm(false);
      showToast("Permintaan revisi terkirim", "Desainer Yolk akan segera memperbarui mockup.");
    }
  };

  if (loading) {
    return (
      <div className="mx-auto flex max-w-4xl items-center justify-center py-28 text-sm text-slate">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Memuat detail pesanan...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-bold text-ink">
          Pesanan &ldquo;{orderId}&rdquo; tidak ditemukan
        </h1>
        <p className="mt-2 text-sm text-slate">
          Periksa kembali penulisan Order ID kamu atau coba tiket demo seperti{" "}
          <Link href="/pesanan/YLK-2026-002" className="font-semibold text-ink underline">
            YLK-2026-002
          </Link>
          .
        </p>
        <Link
          href="/lacak"
          className="mt-6 inline-block rounded-editorial bg-ink px-6 py-3 text-xs font-bold uppercase tracking-widest text-white"
        >
          Kembali ke Pencarian
        </Link>
      </div>
    );
  }

  const stages = order.type === "custom" ? CUSTOM_STAGES : READY_STAGES;
  const activeStageIdx = getStageIndex(order);
  const canPay =
    order.status === "Menunggu Pembayaran" ||
    order.status === "Disetujui" ||
    order.payment.status === "dp_paid";
  const hasMockup = Boolean(order.customSpec?.mockupFrontUrl);
  const freeLeft = order.customSpec
    ? Math.max(0, order.customSpec.maxFreeRevisions - order.customSpec.revisionCount)
    : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/lacak"
          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-slate hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Semua Pesanan
        </Link>
        <Link
          href="/admin"
          className="text-xs font-semibold text-ink underline underline-offset-4 hover:text-yolk-deep"
        >
          Buka di Studio Admin →
        </Link>
      </div>

      {/* Header Banner */}
      <div className="mt-5 flex flex-col justify-between gap-4 border border-ink bg-surface p-6 sm:flex-row sm:items-center sm:p-8">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono text-xl font-bold text-ink sm:text-2xl">
              {order.id}
            </span>
            <span
              className={`rounded-editorial border px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${
                STATUS_BADGE_STYLES[order.status]
              }`}
            >
              {order.status}
            </span>
          </div>
          <p className="mt-1.5 text-sm text-slate">
            Pemesan: <span className="font-semibold text-ink">{order.customer.name}</span> ·{" "}
            {order.type === "custom" ? "Custom Order" : "Ready Stock"} · Dibuat{" "}
            {formatDateID(order.createdAt)}
          </p>
        </div>

        <div className="text-left sm:text-right">
          <p className="text-[11px] font-bold uppercase tracking-widest text-slate">
            Total Tagihan
          </p>
          <p className="font-display text-3xl font-bold tabular-nums text-ink">
            {formatIDR(order.total)}
          </p>
          {order.payment.status === "dp_paid" && (
            <p className="text-xs font-semibold text-amber-800">
              DP 50% lunas · Sisa {formatIDR(order.payment.remainingAmount)}
            </p>
          )}
        </div>
      </div>

      {/* Stage Progress Bar */}
      <div className="mt-6 border border-mist bg-surface p-5 sm:p-6">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
          {stages.map((stage, i) => {
            const done = i < activeStageIdx || (i === activeStageIdx && order.status === "Selesai");
            const current = i === activeStageIdx && order.status !== "Selesai";
            return (
              <div key={stage} className="flex items-start gap-2.5">
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                    done
                      ? "bg-emerald-600 text-white"
                      : current
                      ? "bg-yolk text-ink ring-2 ring-ink"
                      : "bg-mist text-slate"
                  }`}
                >
                  {done ? "✓" : i + 1}
                </span>
                <div className="min-w-0">
                  <p
                    className={`text-xs font-bold leading-snug ${
                      done || current ? "text-ink" : "text-slate"
                    }`}
                  >
                    {stage}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Content Split */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-7">
          {/* DESIGN APPROVAL CARD (Custom Orders) */}
          {order.type === "custom" && order.customSpec && (
            <section className="border border-mist bg-surface p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-mist pb-4">
                <div className="flex items-center gap-2">
                  <Palette className="h-5 w-5 text-ink" />
                  <h2 className="font-display text-xl font-bold text-ink">
                    Eksekusi & Persetujuan Desain
                  </h2>
                </div>
                <span className="rounded-editorial bg-canvas px-2.5 py-1 text-xs font-semibold text-ink">
                  Revisi: {order.customSpec.revisionCount}/{order.customSpec.maxFreeRevisions}{" "}
                  gratis
                </span>
              </div>

              {hasMockup ? (
                <div className="mt-5">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setMockupSide("front")}
                      className={`rounded-editorial border px-4 py-1.5 text-xs font-bold uppercase tracking-wider ${
                        mockupSide === "front"
                          ? "border-ink bg-ink text-white"
                          : "border-mist bg-canvas text-ink"
                      }`}
                    >
                      Mockup Depan
                    </button>
                    <button
                      type="button"
                      onClick={() => setMockupSide("back")}
                      className={`rounded-editorial border px-4 py-1.5 text-xs font-bold uppercase tracking-wider ${
                        mockupSide === "back"
                          ? "border-ink bg-ink text-white"
                          : "border-mist bg-canvas text-ink"
                      }`}
                    >
                      Mockup Belakang
                    </button>
                  </div>

                  <div className="mt-4 overflow-hidden bg-[#F2F2EF]">
                    <img
                      src={
                        mockupSide === "front"
                          ? order.customSpec.mockupFrontUrl
                          : order.customSpec.mockupBackUrl || order.customSpec.mockupFrontUrl
                      }
                      alt="Mockup Jersey"
                      className="aspect-[4/3] w-full object-contain p-4"
                    />
                  </div>

                  {/* Buyer Approval Actions */}
                  {order.status === "Review Desain" && (
                    <div className="mt-5 space-y-4">
                      <div className="flex flex-col gap-3 sm:flex-row">
                        <button
                          type="button"
                          onClick={handleApproveDesign}
                          disabled={busyAction}
                          className="flex flex-1 items-center justify-center gap-2 rounded-editorial bg-ink py-3.5 text-xs font-bold uppercase tracking-widest text-white hover:bg-emerald-600"
                        >
                          <CheckCircle2 className="h-4 w-4" /> Setujui Desain
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowRevisionForm((v) => !v)}
                          className="flex flex-1 items-center justify-center gap-2 rounded-editorial border border-ink bg-white py-3.5 text-xs font-bold uppercase tracking-widest text-ink hover:bg-yolk-soft"
                        >
                          <MessageSquareWarning className="h-4 w-4" /> Minta Revisi (
                          {freeLeft > 0 ? `${freeLeft} gratis` : `+${formatIDR(EXTRA_REVISION_FEE)}`})
                        </button>
                      </div>

                      {showRevisionForm && (
                        <form
                          onSubmit={handleRequestRevision}
                          className="border border-amber-300 bg-amber-50 p-4"
                        >
                          <label className="text-xs font-bold text-ink">
                            Tuliskan poin revisi yang diinginkan
                          </label>
                          <textarea
                            rows={3}
                            required
                            value={revisionComment}
                            onChange={(e) => setRevisionComment(e.target.value)}
                            placeholder="Contoh: Warna kuning sedikit lebih gelap, ukuran logo dada kiri diperbesar 10%..."
                            className="mt-2 w-full rounded-editorial border border-amber-300 bg-white p-3 text-sm focus:border-ink focus:outline-none"
                          />
                          {freeLeft === 0 && (
                            <p className="mt-2 text-xs font-semibold text-amber-900">
                              Kuota 2× revisi gratis sudah habis. Revisi ini akan menambahkan
                              biaya studio {formatIDR(EXTRA_REVISION_FEE)}.
                            </p>
                          )}
                          <button
                            type="submit"
                            disabled={busyAction}
                            className="mt-3 rounded-editorial bg-ink px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-yolk hover:text-ink"
                          >
                            Kirim Catatan Revisi
                          </button>
                        </form>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div className="mt-5 flex flex-col items-center justify-center border border-dashed border-mist bg-canvas px-6 py-10 text-center">
                  <Clock className="h-7 w-7 text-yolk-deep" />
                  <p className="mt-3 font-display text-base font-bold text-ink">
                    Mockup sedang dikerjakan desainer Yolk
                  </p>
                  <p className="mt-1 max-w-md text-xs text-slate">
                    Kamu dapat mencoba mengunggah mockup sebagai admin melalui halaman{" "}
                    <Link href="/admin" className="font-semibold text-ink underline">
                      Studio Admin
                    </Link>{" "}
                    untuk melihat alur persetujuan secara langsung.
                  </p>
                </div>
              )}

              {/* Revision History */}
              {order.customSpec.revisionNotes.length > 0 && (
                <div className="mt-6 border-t border-mist pt-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate">
                    Riwayat Catatan Revisi
                  </p>
                  <ul className="mt-2.5 space-y-2">
                    {order.customSpec.revisionNotes.map((note) => (
                      <li
                        key={note.id}
                        className="border border-mist bg-canvas p-3 text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-ink">
                            Revisi #{note.round}{" "}
                            {note.isPaidExtra ? "(Berbayar)" : "(Gratis)"}
                          </span>
                          <span className="text-slate">{formatDateID(note.createdAt)}</span>
                        </div>
                        <p className="mt-1 text-ink">{note.comment}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}

          {/* PAYMENT PANEL */}
          {canPay && (
            <PaymentPanel order={order} onOrderUpdated={handleOrderUpdated} />
          )}

          {/* Order Items / Specs */}
          <section className="border border-mist bg-surface p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-ink">
              Detail Pesanan
            </h2>
            {order.type === "ready_stock" ? (
              <ul className="mt-4 divide-y divide-mist">
                {order.items.map((item) => (
                  <li key={item.key} className="flex gap-4 py-3">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-20 w-16 bg-[#F2F2EF] object-cover"
                    />
                    <div className="flex flex-1 items-center justify-between text-sm">
                      <div>
                        <p className="font-bold text-ink">{item.name}</p>
                        <p className="text-xs text-slate">
                          Ukuran {item.size} · {item.fabric} · Qty {item.quantity}
                        </p>
                      </div>
                      <span className="font-bold tabular-nums text-ink">
                        {formatIDR(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            ) : order.customSpec ? (
              <div className="mt-4 space-y-5">
                <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
                  <div className="bg-canvas p-3">
                    <span className="text-slate">Olahraga</span>
                    <p className="mt-0.5 font-bold text-ink">{order.customSpec.sport}</p>
                  </div>
                  <div className="bg-canvas p-3">
                    <span className="text-slate">Kerah</span>
                    <p className="mt-0.5 font-bold text-ink">{order.customSpec.collar}</p>
                  </div>
                  <div className="bg-canvas p-3">
                    <span className="text-slate">Bahan</span>
                    <p className="mt-0.5 font-bold text-ink">{order.customSpec.fabric}</p>
                  </div>
                  <div className="bg-canvas p-3">
                    <span className="text-slate">Warna Dominan</span>
                    <p className="mt-0.5 flex items-center gap-1.5 font-bold text-ink">
                      <span
                        className="h-3 w-3 rounded-full border border-black/20"
                        style={{ backgroundColor: order.customSpec.primaryColor }}
                      />
                      {order.customSpec.primaryColorName}
                    </p>
                  </div>
                  <div className="bg-canvas p-3">
                    <span className="text-slate">Jumlah</span>
                    <p className="mt-0.5 font-bold text-ink">{order.customSpec.quantity} pcs</p>
                  </div>
                  <div className="bg-canvas p-3">
                    <span className="text-slate">Referensi</span>
                    <p className="mt-0.5 font-bold text-ink">
                      {order.customSpec.referenceFiles.length} file
                    </p>
                  </div>
                </div>

                {order.customSpec.notes && (
                  <div className="border-l-2 border-yolk bg-canvas p-3 text-xs text-ink">
                    <span className="font-bold">Catatan Pembeli: </span>
                    {order.customSpec.notes}
                  </div>
                )}

                {order.customSpec.referenceFiles.length > 0 && (
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate">
                      Sketsa Terlampir
                    </p>
                    <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
                      {order.customSpec.referenceFiles.map((file) => (
                        <div key={file.id} className="overflow-hidden border border-mist">
                          {file.type === "application/pdf" ? (
                            <div className="flex aspect-[4/3] flex-col items-center justify-center bg-canvas p-2 text-xs">
                              <FileText className="h-6 w-6 text-ink" />
                              <span className="mt-1 truncate">{file.name}</span>
                            </div>
                          ) : (
                            <img
                              src={file.dataUrl}
                              alt={file.name}
                              className="aspect-[4/3] w-full object-cover"
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {order.customSpec.roster.length > 0 && (
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate">
                      Roster Tim ({order.customSpec.roster.length} pemain)
                    </p>
                    <div className="mt-2 max-h-60 overflow-y-auto border border-mist">
                      <table className="w-full text-left text-xs">
                        <thead className="sticky top-0 bg-canvas uppercase text-slate">
                          <tr>
                            <th className="px-3 py-2">#</th>
                            <th className="px-3 py-2">Nama Punggung</th>
                            <th className="px-3 py-2">No.</th>
                            <th className="px-3 py-2">Ukuran</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-mist">
                          {order.customSpec.roster.map((r, i) => (
                            <tr key={r.id}>
                              <td className="px-3 py-1.5 text-slate">{i + 1}</td>
                              <td className="px-3 py-1.5 font-semibold text-ink">
                                {r.playerName || "-"}
                              </td>
                              <td className="px-3 py-1.5 tabular-nums text-ink">
                                {r.number || "-"}
                              </td>
                              <td className="px-3 py-1.5 font-bold text-ink">{r.size}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            ) : null}
          </section>
        </div>

        {/* Right Column: Shipping & Timeline */}
        <div className="space-y-6 lg:col-span-5">
          {/* Price Breakdown */}
          <div className="border border-mist bg-surface p-6">
            <h3 className="font-display text-lg font-bold text-ink">Rincian Biaya</h3>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate">Subtotal</dt>
                <dd className="tabular-nums text-ink">{formatIDR(order.subtotal)}</dd>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <dt>Diskon Grosir</dt>
                  <dd className="tabular-nums">-{formatIDR(order.discount)}</dd>
                </div>
              )}
              {order.revisionFee > 0 && (
                <div className="flex justify-between text-amber-800">
                  <dt>Biaya Revisi Tambahan</dt>
                  <dd className="tabular-nums">{formatIDR(order.revisionFee)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-slate">Ongkir ({order.courier.name})</dt>
                <dd className="tabular-nums text-ink">{formatIDR(order.shippingFee)}</dd>
              </div>
              <div className="flex justify-between border-t border-mist pt-3 font-display text-lg font-bold text-ink">
                <dt>Total</dt>
                <dd className="tabular-nums">{formatIDR(order.total)}</dd>
              </div>
              <div className="flex justify-between text-xs text-slate">
                <dt>Sudah Dibayar</dt>
                <dd className="font-semibold tabular-nums text-emerald-700">
                  {formatIDR(order.payment.paidAmount)}
                </dd>
              </div>
            </dl>
          </div>

          {/* Shipping */}
          <div className="border border-mist bg-surface p-6">
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-ink" />
              <h3 className="font-display text-lg font-bold text-ink">Pengiriman</h3>
            </div>
            <div className="mt-3 space-y-1 text-sm">
              <p className="font-semibold text-ink">
                {order.courier.name} — {order.courier.service} ({order.courier.etd})
              </p>
              <p className="text-xs text-slate">
                {order.customer.address}, {order.customer.city}
              </p>
              <p className="text-xs text-slate">WA: {order.customer.whatsapp}</p>
              {order.trackingNumber && (
                <p className="mt-2 inline-block rounded-editorial bg-yolk-soft px-3 py-1 font-mono text-xs font-bold text-ink">
                  No. Resi: {order.trackingNumber}
                </p>
              )}
            </div>
          </div>

          {/* Live Timeline */}
          <div className="border border-mist bg-surface p-6">
            <h3 className="font-display text-lg font-bold text-ink">Riwayat Status</h3>
            <ol className="mt-4 space-y-4 border-l-2 border-mist pl-4">
              {[...order.timeline].reverse().map((event, idx) => (
                <li key={`${event.timestamp}-${idx}`} className="relative">
                  <span
                    className={`absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full ${
                      idx === 0 ? "bg-yolk ring-2 ring-ink" : "bg-zinc-400"
                    }`}
                  />
                  <p className="text-xs font-bold text-ink">{event.status}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate">{event.note}</p>
                  <p className="mt-0.5 text-[10px] text-zinc-400">
                    {formatDateID(event.timestamp)}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
