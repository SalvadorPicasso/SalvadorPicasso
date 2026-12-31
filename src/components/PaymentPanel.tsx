"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Copy,
  CreditCard,
  Loader2,
  QrCode,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import {
  formatIDR,
  generateVaNumber,
  PAYMENT_METHOD_LABELS,
} from "@/lib/format";
import { Order, PaymentMethod, PaymentScheme } from "@/types/yolk";

function FakeQrisSvg({ seed }: { seed: string }) {
  // Deterministic crisp geometric QR-like graphic for realistic demo UI
  const size = 21;
  const cells = useMemo(() => {
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
      hash = (hash * 31 + seed.charCodeAt(i)) % 1000000;
    }
    const grid: boolean[][] = [];
    for (let r = 0; r < size; r++) {
      const row: boolean[] = [];
      for (let c = 0; c < size; c++) {
        const inTL = r < 7 && c < 7;
        const inTR = r < 7 && c >= size - 7;
        const inBL = r >= size - 7 && c < 7;
        if (inTL || inTR || inBL) {
          const lr = inBL ? r - (size - 7) : r;
          const lc = inTR ? c - (size - 7) : c;
          const border = lr === 0 || lr === 6 || lc === 0 || lc === 6;
          const core = lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4;
          row.push(border || core);
        } else {
          hash = (hash * 1103515245 + 12345 + r * 17 + c * 31) & 0x7fffffff;
          row.push((hash % 100) < 48);
        }
      }
      grid.push(row);
    }
    return grid;
  }, [seed]);

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="h-44 w-44 rounded-editorial border border-mist bg-white p-2"
      aria-label="Kode QRIS Demo"
    >
      {cells.map((row, r) =>
        row.map((on, c) =>
          on ? <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#0A0A0A" /> : null
        )
      )}
    </svg>
  );
}

export function PaymentPanel({
  order,
  onOrderUpdated,
}: {
  order: Order;
  onOrderUpdated: (updated: Order) => void;
}) {
  const isCustom = order.type === "custom";
  const isDpPaid = order.payment.status === "dp_paid";
  const isPaid = order.payment.status === "paid";

  const [scheme, setScheme] = useState<PaymentScheme>(
    isCustom ? order.payment.scheme : "full"
  );
  const [method, setMethod] = useState<PaymentMethod>(
    order.payment.method || "qris"
  );
  const [processing, setProcessing] = useState(false);
  const [copied, setCopied] = useState(false);

  const amountDue = isDpPaid
    ? order.payment.remainingAmount
    : scheme === "dp50"
    ? Math.round(order.total * 0.5)
    : order.total;

  const paymentKind: "dp" | "full" | "settlement" = isDpPaid
    ? "settlement"
    : scheme === "dp50"
    ? "dp"
    : "full";

  const vaNumber =
    method === "qris" ? "" : generateVaNumber(method, order.id);

  const handleCopy = () => {
    if (!vaNumber) return;
    navigator.clipboard?.writeText(vaNumber.replace(/\s+/g, ""));
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleSimulateWebhook = async () => {
    setProcessing(true);
    try {
      const res = await fetch("/api/payments/webhook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: order.id,
          method,
          scheme: isCustom ? scheme : "full",
          paymentKind,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { order: Order };
        onOrderUpdated(data.order);
      } else {
        throw new Error("API fallback");
      }
    } catch {
      // Client-side fallback if serverless fs unavailable
      const now = new Date().toISOString();
      const ref = `WH-${method.toUpperCase()}-${Math.floor(100000 + Math.random() * 900000)}`;
      const dpAmount = Math.round(order.total * 0.5);
      const isDp = paymentKind === "dp";
      const updated: Order = {
        ...order,
        status: paymentKind === "settlement" ? "Pengiriman" : "Produksi",
        updatedAt: now,
        payment: {
          ...order.payment,
          scheme,
          method,
          status: isDp ? "dp_paid" : "paid",
          dpAmount,
          paidAmount: isDp ? dpAmount : order.total,
          remainingAmount: isDp ? order.total - dpAmount : 0,
          vaNumber: method === "qris" ? undefined : vaNumber,
          referenceId: ref,
          dpPaidAt: isDp ? now : order.payment.dpPaidAt,
          paidAt: isDp ? order.payment.paidAt : now,
        },
        timeline: [
          ...order.timeline,
          {
            status: paymentKind === "settlement" ? "Pengiriman" : "Produksi",
            timestamp: now,
            note: `Pembayaran ${PAYMENT_METHOD_LABELS[method].short} (${ref}) terverifikasi.`,
          },
        ],
      };
      onOrderUpdated(updated);
    } finally {
      setProcessing(false);
    }
  };

  if (isPaid) {
    return (
      <div className="border border-emerald-300 bg-emerald-50 p-6">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700" />
          <div>
            <h3 className="font-display text-lg font-bold text-emerald-950">
              Pembayaran Lunas Terverifikasi
            </h3>
            <p className="mt-1 text-sm text-emerald-900">
              Total dibayar{" "}
              <span className="font-bold tabular-nums">
                {formatIDR(order.payment.paidAmount)}
              </span>{" "}
              melalui{" "}
              <span className="font-semibold">
                {order.payment.method
                  ? PAYMENT_METHOD_LABELS[order.payment.method].short
                  : "Gateway"}
              </span>
              .
            </p>
            {order.payment.referenceId && (
              <p className="mt-1 font-mono text-xs text-emerald-800">
                Ref Webhook: {order.payment.referenceId}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  const methods: PaymentMethod[] = [
    "qris",
    "va_bca",
    "va_mandiri",
    "va_bni",
    "va_bri",
    "bank_transfer",
  ];

  return (
    <div className="border border-ink bg-surface p-6 shadow-sm">
      <div className="flex items-center justify-between border-b border-mist pb-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate">
            Pembayaran Otomatis
          </p>
          <h3 className="mt-0.5 font-display text-xl font-bold text-ink">
            {isDpPaid ? "Pelunasan Sisa 50%" : "Selesaikan Pembayaran"}
          </h3>
        </div>
        <span className="inline-flex items-center gap-1 rounded-editorial bg-canvas px-2.5 py-1 text-[11px] font-semibold text-ink">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" /> Midtrans/Xendit Ready
        </span>
      </div>

      {/* Scheme selector for custom orders (not yet paid DP) */}
      {isCustom && !isDpPaid && (
        <div className="mt-5">
          <p className="text-xs font-bold uppercase tracking-wider text-ink">
            Pilih Skema Pembayaran
          </p>
          <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setScheme("dp50")}
              className={`rounded-editorial border p-3.5 text-left transition-colors ${
                scheme === "dp50"
                  ? "border-ink bg-yolk-soft"
                  : "border-mist bg-canvas hover:border-ink"
              }`}
            >
              <p className="text-xs font-bold uppercase tracking-wider text-ink">
                DP 50% (Rekomendasi Tim)
              </p>
              <p className="mt-1 font-display text-lg font-bold tabular-nums text-ink">
                {formatIDR(Math.round(order.total * 0.5))}
              </p>
              <p className="mt-0.5 text-[11px] text-slate">
                Sisa pelunasan sebelum pengiriman
              </p>
            </button>
            <button
              type="button"
              onClick={() => setScheme("full")}
              className={`rounded-editorial border p-3.5 text-left transition-colors ${
                scheme === "full"
                  ? "border-ink bg-yolk-soft"
                  : "border-mist bg-canvas hover:border-ink"
              }`}
            >
              <p className="text-xs font-bold uppercase tracking-wider text-ink">
                Lunas 100% di Awal
              </p>
              <p className="mt-1 font-display text-lg font-bold tabular-nums text-ink">
                {formatIDR(order.total)}
              </p>
              <p className="mt-0.5 text-[11px] text-slate">
                Tanpa tagihan kedua, langsung kirim
              </p>
            </button>
          </div>
        </div>
      )}

      {/* Payment method selector */}
      <div className="mt-5">
        <p className="text-xs font-bold uppercase tracking-wider text-ink">
          Pilih Metode Pembayaran
        </p>
        <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {methods.map((m) => {
            const meta = PAYMENT_METHOD_LABELS[m];
            const active = method === m;
            return (
              <button
                key={m}
                type="button"
                onClick={() => setMethod(m)}
                className={`flex items-center justify-between rounded-editorial border px-3.5 py-2.5 text-left text-xs font-semibold transition-colors ${
                  active
                    ? "border-ink bg-ink text-white"
                    : "border-mist bg-white text-ink hover:border-ink"
                }`}
              >
                <span className="flex items-center gap-2">
                  {m === "qris" ? (
                    <QrCode className="h-4 w-4 shrink-0" />
                  ) : (
                    <CreditCard className="h-4 w-4 shrink-0" />
                  )}
                  {meta.short}
                </span>
                <span
                  className={`text-[10px] ${
                    active ? "text-yolk" : "text-slate"
                  }`}
                >
                  {meta.group}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Payment instructions preview */}
      <div className="mt-5 border border-mist bg-canvas p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-mist pb-3">
          <span className="text-xs font-medium text-slate">Nominal Tagihan</span>
          <span className="font-display text-2xl font-bold tabular-nums text-ink">
            {formatIDR(amountDue)}
          </span>
        </div>

        {method === "qris" ? (
          <div className="mt-4 flex flex-col items-center gap-3 text-center sm:flex-row sm:text-left">
            <FakeQrisSvg seed={`${order.id}-${amountDue}`} />
            <div className="space-y-1.5">
              <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink">
                <Smartphone className="h-3.5 w-3.5" /> Scan QRIS Instan
              </p>
              <p className="text-xs leading-relaxed text-slate">
                Buka GoPay, OVO, DANA, ShopeePay, BCA Mobile, Livin&apos; Mandiri, atau BRImo
                lalu pindai kode di samping. Verifikasi otomatis via webhook.
              </p>
              <p className="text-[11px] font-medium text-amber-800">
                *Mode Demo MVP: klik tombol simulasi di bawah untuk menguji webhook verifikasi.
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-4 space-y-2">
            <p className="text-xs text-slate">
              Nomor {PAYMENT_METHOD_LABELS[method].label}
            </p>
            <div className="flex items-center justify-between gap-3 rounded-editorial border border-mist bg-white px-4 py-3">
              <span className="font-mono text-base font-bold tracking-wider text-ink sm:text-lg">
                {vaNumber}
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 rounded-editorial bg-ink px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-yolk hover:text-ink"
              >
                <Copy className="h-3 w-3" /> {copied ? "Tersalin" : "Salin"}
              </button>
            </div>
            <p className="text-[11px] text-slate">
              Atas nama: <span className="font-semibold text-ink">PT Yolk Apparel Indonesia</span>.
              Status otomatis berubah setelah pembayaran diterima.
            </p>
          </div>
        )}
      </div>

      {/* Simulated Webhook Verification Button */}
      <button
        type="button"
        onClick={handleSimulateWebhook}
        disabled={processing}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-editorial bg-yolk py-4 text-xs font-bold uppercase tracking-widest text-ink transition-colors hover:bg-yolk-bright disabled:opacity-60"
      >
        {processing ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Memverifikasi Webhook...
          </>
        ) : (
          <>
            <CheckCircle2 className="h-4 w-4" />
            Simulasikan Pembayaran Berhasil ({formatIDR(amountDue)})
          </>
        )}
      </button>
    </div>
  );
}
