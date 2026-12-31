"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  Copy,
  Gift,
  LogOut,
  Package,
  Shield,
  Tag,
  User,
} from "lucide-react";
import { useYolkStore } from "@/components/YolkStoreProvider";
import { formatDateID, formatIDR, STATUS_BADGE_STYLES } from "@/lib/format";

export default function AkunPage() {
  const router = useRouter();
  const { currentUser, logout, getOffersForMember, orders, showToast } = useYolkStore();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-mist text-ink">
          <User className="h-6 w-6" />
        </div>
        <h1 className="mt-4 font-hero text-4xl uppercase text-ink">
          Belum Login
        </h1>
        <p className="mt-2 text-sm text-slate">
          Masuk atau daftar sebagai member Yolk untuk melihat penawaran eksklusif dan riwayat
          pesananmu.
        </p>
        <Link
          href="/masuk"
          className="mt-6 inline-flex items-center gap-2 rounded-editorial bg-ink px-7 py-3.5 text-xs font-bold uppercase tracking-widest text-white hover:bg-yolk hover:text-ink"
        >
          Masuk / Daftar <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  const myOffers = getOffersForMember(currentUser.id);
  const myOrders = orders.filter(
    (o) =>
      o.customer.email.toLowerCase() === currentUser.email.toLowerCase() ||
      o.customer.whatsapp === currentUser.whatsapp
  );

  const handleCopyCode = (id: string, code: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedId(id);
    showToast("Kode promo disalin", `Gunakan ${code} saat checkout atau custom order.`);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      {/* Header Profile */}
      <div className="flex flex-col justify-between gap-6 border border-ink bg-surface p-6 sm:flex-row sm:items-center sm:p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-ink font-hero text-2xl uppercase text-yolk">
            {currentUser.name.charAt(0)}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-hero text-3xl uppercase leading-none text-ink sm:text-4xl">
                {currentUser.name}
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                Sedang Login
              </span>
              <span className="rounded-editorial bg-yolk px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-ink">
                Tier {currentUser.tier}
              </span>
            </div>
            <p className="mt-1.5 text-sm text-slate">
              {currentUser.email} · WA {currentUser.whatsapp}
              {currentUser.teamName ? ` · ${currentUser.teamName}` : ""}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {currentUser.role === "admin" && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-editorial bg-yolk px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-ink hover:bg-yolk-bright"
            >
              <Shield className="h-3.5 w-3.5" /> Studio Admin
            </Link>
          )}
          <button
            type="button"
            onClick={() => {
              logout();
              router.push("/");
            }}
            className="inline-flex items-center gap-1.5 rounded-editorial border border-ink px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-ink hover:bg-ink hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" /> Keluar
          </button>
        </div>
      </div>

      {/* Member Exclusive Offers */}
      <section className="mt-10">
        <div className="flex items-end justify-between border-b border-mist pb-3">
          <div className="flex items-center gap-2">
            <Gift className="h-5 w-5 text-ink" />
            <h2 className="font-display text-2xl font-bold text-ink">
              Penawaran Khusus Untukmu ({myOffers.length})
            </h2>
          </div>
          <Link
            href="/custom"
            className="text-xs font-bold uppercase tracking-wider text-ink underline-offset-4 hover:underline"
          >
            Pakai di Custom Order →
          </Link>
        </div>

        {myOffers.length === 0 ? (
          <div className="mt-5 border border-dashed border-mist bg-surface p-10 text-center text-sm text-slate">
            Belum ada penawaran aktif saat ini. Pantau terus dari Studio Admin Yolk!
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            {myOffers.map((offer) => {
              const isPersonal = offer.targetMemberId === currentUser.id;
              return (
                <div
                  key={offer.id}
                  className={`flex flex-col justify-between border p-6 ${
                    isPersonal
                      ? "border-ink bg-yolk-soft"
                      : "border-mist bg-surface"
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-editorial px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                          isPersonal
                            ? "bg-ink text-yolk"
                            : "bg-canvas text-ink"
                        }`}
                      >
                        <Tag className="h-3 w-3" />
                        {isPersonal ? "Khusus Kamu" : "Semua Member"}
                      </span>
                      <span className="font-display text-xl font-bold text-ink">
                        {offer.discountType === "percent"
                          ? `-${offer.discountValue}%`
                          : `-${formatIDR(offer.discountValue)}`}
                      </span>
                    </div>
                    <h3 className="mt-3 font-display text-lg font-bold text-ink">
                      {offer.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate">
                      {offer.description}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-black/10 pt-4">
                    <span className="rounded-editorial border border-ink bg-white px-3 py-1.5 font-mono text-xs font-bold tracking-wider text-ink">
                      {offer.code}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopyCode(offer.id, offer.code)}
                        className="inline-flex items-center gap-1 rounded-editorial bg-ink px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white hover:bg-zinc-800"
                      >
                        {copiedId === offer.id ? (
                          <>
                            <Check className="h-3 w-3" /> Tersalin
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" /> Salin Kode
                          </>
                        )}
                      </button>
                      <Link
                        href="/koleksi"
                        className="text-[11px] font-bold uppercase tracking-wider text-ink underline-offset-4 hover:underline"
                      >
                        Belanja →
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Member Orders */}
      <section className="mt-12">
        <div className="flex items-center gap-2 border-b border-mist pb-3">
          <Package className="h-5 w-5 text-ink" />
          <h2 className="font-display text-2xl font-bold text-ink">
            Riwayat Pesananmu ({myOrders.length})
          </h2>
        </div>

        {myOrders.length === 0 ? (
          <div className="mt-5 border border-dashed border-mist bg-surface p-10 text-center">
            <p className="text-sm text-slate">
              Belum ada pesanan terhubung dengan akun ini.
            </p>
            <div className="mt-4 flex justify-center gap-3">
              <Link
                href="/koleksi"
                className="rounded-editorial bg-ink px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white"
              >
                Lihat Koleksi
              </Link>
              <Link
                href="/custom"
                className="rounded-editorial border border-ink px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-ink"
              >
                Buat Custom
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-5 space-y-3">
            {myOrders.map((order) => (
              <Link
                key={order.id}
                href={`/pesanan?id=${encodeURIComponent(order.id)}`}
                className="flex flex-col justify-between gap-3 border border-mist bg-surface p-5 hover:border-ink sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-bold text-ink">{order.id}</span>
                    <span
                      className={`rounded-editorial border px-2 py-0.5 text-[10px] font-bold uppercase ${
                        STATUS_BADGE_STYLES[order.status]
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate">
                    Diperbarui {formatDateID(order.updatedAt)}
                  </p>
                </div>
                <span className="font-display text-lg font-bold tabular-nums text-ink">
                  {formatIDR(order.total)}
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
