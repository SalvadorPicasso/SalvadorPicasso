"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Package, Search } from "lucide-react";
import { useYolkStore } from "@/components/YolkStoreProvider";
import { formatDateID, formatIDR, STATUS_BADGE_STYLES } from "@/lib/format";

export default function LacakPage() {
  const router = useRouter();
  const { orders } = useYolkStore();
  const [orderInput, setOrderInput] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = orderInput.trim().toUpperCase();
    if (!cleaned) return;
    router.push(`/pesanan?id=${encodeURIComponent(cleaned)}`);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="text-center">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate">
          Pelacakan & Persetujuan Desain
        </p>
        <h1 className="mt-2 font-hero text-5xl font-normal uppercase leading-none tracking-[0.01em] text-ink sm:text-6xl">
          Lacak Pesanan Yolk.
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm text-slate">
          Masukkan Order ID untuk melihat progres mockup, meminta revisi, melakukan pembayaran
          DP/Pelunasan, atau memantau nomor resi pengiriman.
        </p>
      </div>

      <form
        onSubmit={handleSearch}
        className="mx-auto mt-8 flex max-w-xl flex-col gap-3 sm:flex-row"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate" />
          <input
            type="text"
            value={orderInput}
            onChange={(e) => setOrderInput(e.target.value)}
            placeholder="Contoh: YLK-2026-002"
            className="h-12 w-full rounded-editorial border border-ink bg-surface pl-11 pr-4 font-mono text-sm font-semibold uppercase text-ink placeholder:font-sans placeholder:font-normal placeholder:normal-case placeholder:text-slate focus:outline-none focus:ring-2 focus:ring-yolk"
          />
        </div>
        <button
          type="submit"
          className="inline-flex h-12 items-center justify-center gap-2 rounded-editorial bg-ink px-7 text-xs font-bold uppercase tracking-widest text-white hover:bg-yolk hover:text-ink"
        >
          Cek Status <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      {/* Quick Demo Order IDs */}
      <div className="mt-14">
        <div className="flex items-center justify-between border-b border-mist pb-3">
          <h2 className="font-display text-lg font-bold text-ink">
            Pesanan Terbaru & Demo
          </h2>
          <span className="text-xs text-slate">{orders.length} tiket tersimpan</span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/pesanan?id=${encodeURIComponent(order.id)}`}
              className="group flex flex-col justify-between gap-4 border border-mist bg-surface p-5 transition-colors hover:border-ink sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-editorial bg-canvas text-ink group-hover:bg-yolk">
                  <Package className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-bold text-ink">
                      {order.id}
                    </span>
                    <span
                      className={`rounded-editorial border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                        STATUS_BADGE_STYLES[order.status]
                      }`}
                    >
                      {order.status}
                    </span>
                    <span className="text-[11px] font-medium uppercase tracking-wider text-slate">
                      {order.type === "custom" ? "Custom Order" : "Ready Stock"}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-ink">
                    {order.customer.name} ·{" "}
                    <span className="text-slate">
                      {order.type === "custom" && order.customSpec
                        ? `${order.customSpec.sport} (${order.customSpec.quantity} pcs)`
                        : `${order.items.reduce((s, i) => s + i.quantity, 0)} pcs Ready Stock`}
                    </span>
                  </p>
                  <p className="mt-0.5 text-xs text-slate">
                    Diperbarui {formatDateID(order.updatedAt)}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <span className="font-display text-lg font-bold tabular-nums text-ink">
                  {formatIDR(order.total)}
                </span>
                <ArrowRight className="h-4 w-4 text-slate transition-transform group-hover:translate-x-1 group-hover:text-ink" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
