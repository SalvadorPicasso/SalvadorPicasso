"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Loader2, ShoppingBag, Tag } from "lucide-react";
import { useYolkStore } from "@/components/YolkStoreProvider";
import { COURIER_OPTIONS } from "@/data/catalog";
import { formatIDR, generateOrderId, getBulkDiscountRate } from "@/lib/format";
import { Order } from "@/types/yolk";

export default function CheckoutPage() {
  const router = useRouter();
  const {
    cart,
    cartCount,
    cartSubtotal,
    cartDiscount,
    cartTotal,
    clearCart,
    upsertOrderLocal,
    currentUser,
    calculateOfferDiscount,
    showToast,
  } = useYolkStore();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [city, setCity] = useState("Jakarta Selatan");
  const [address, setAddress] = useState("");
  const [courierId, setCourierId] = useState(COURIER_OPTIONS[1].id);
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromoCode, setAppliedPromoCode] = useState("");
  const [promoError, setPromoError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!currentUser) return;
    setName((prev) => prev || currentUser.name);
    setEmail((prev) => prev || currentUser.email);
    setWhatsapp((prev) => prev || currentUser.whatsapp);
  }, [currentUser]);

  const selectedCourier = useMemo(
    () => COURIER_OPTIONS.find((c) => c.id === courierId) || COURIER_OPTIONS[0],
    [courierId]
  );

  const promoResult = useMemo(() => {
    if (!appliedPromoCode) return { valid: false, discount: 0 };
    return calculateOfferDiscount(appliedPromoCode, cartTotal);
  }, [appliedPromoCode, cartTotal, calculateOfferDiscount]);

  const promoDiscount = promoResult.valid ? promoResult.discount : 0;
  const grandTotal = Math.max(0, cartTotal - promoDiscount + selectedCourier.price);
  const discountRate = getBulkDiscountRate(cartCount);

  const handleApplyPromo = () => {
    const res = calculateOfferDiscount(promoInput, cartTotal);
    if (!res.valid) {
      setPromoError(res.error || "Kode promo tidak valid.");
      setAppliedPromoCode("");
      return;
    }
    setPromoError(null);
    setAppliedPromoCode(promoInput.trim().toUpperCase());
    showToast("Kode promo aktif!", `Potongan ${formatIDR(res.discount)} diterapkan.`);
  };

  if (cart.length === 0) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-24 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-mist text-slate">
          <ShoppingBag className="h-7 w-7" />
        </div>
        <h1 className="mt-5 font-display text-3xl font-bold text-ink">
          Keranjang belanja kosong
        </h1>
        <p className="mt-2 text-sm text-slate">
          Tambahkan jersey ready stock terlebih dahulu untuk melanjutkan ke halaman checkout.
        </p>
        <Link
          href="/koleksi"
          className="mt-6 rounded-editorial bg-ink px-6 py-3 text-xs font-bold uppercase tracking-widest text-white hover:bg-yolk hover:text-ink"
        >
          Jelajahi Koleksi
        </Link>
      </div>
    );
  }

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const now = new Date().toISOString();
    const orderId = generateOrderId();

    const newOrder: Order = {
      id: orderId,
      type: "ready_stock",
      status: "Menunggu Pembayaran",
      createdAt: now,
      updatedAt: now,
      customer: {
        name: name.trim(),
        email: email.trim() || "-",
        whatsapp: whatsapp.trim(),
        city: city.trim(),
        address: address.trim(),
      },
      courier: selectedCourier,
      items: cart,
      subtotal: cartSubtotal,
      discount: cartDiscount + promoDiscount,
      promoCode: appliedPromoCode || undefined,
      promoDiscount: promoDiscount || undefined,
      shippingFee: selectedCourier.price,
      revisionFee: 0,
      total: grandTotal,
      payment: {
        scheme: "full",
        status: "unpaid",
        totalAmount: grandTotal,
        dpAmount: Math.round(grandTotal * 0.5),
        paidAmount: 0,
        remainingAmount: grandTotal,
      },
      timeline: [
        {
          status: "Menunggu Pembayaran",
          timestamp: now,
          note: "Pesanan ready stock dibuat. Silakan selesaikan pembayaran via QRIS / Virtual Account.",
        },
      ],
    };

    upsertOrderLocal(newOrder);
    clearCart();
    showToast("Pesanan dibuat!", `Lanjutkan pembayaran untuk ${orderId}`);
    router.push(`/pesanan?id=${encodeURIComponent(orderId)}`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Link
        href="/koleksi"
        className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-slate hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Kembali Belanja
      </Link>
      <h1 className="mt-4 font-hero text-4xl font-normal uppercase leading-none tracking-[0.01em] text-ink sm:text-5xl">
        Checkout Ready Stock.
      </h1>

      <form onSubmit={handleCheckout} className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-7">
          <div className="border border-mist bg-surface p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-ink">Data Penerima</h2>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-ink">Nama Lengkap *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1.5 w-full rounded-editorial border border-mist bg-canvas px-3 py-2.5 text-sm focus:border-ink focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-ink">No. WhatsApp *</label>
                <input
                  type="tel"
                  required
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  className="mt-1.5 w-full rounded-editorial border border-mist bg-canvas px-3 py-2.5 text-sm focus:border-ink focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-ink">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1.5 w-full rounded-editorial border border-mist bg-canvas px-3 py-2.5 text-sm focus:border-ink focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-ink">Kota *</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="mt-1.5 w-full rounded-editorial border border-mist bg-canvas px-3 py-2.5 text-sm focus:border-ink focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-ink">Alamat Lengkap *</label>
                <textarea
                  rows={2}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="mt-1.5 w-full rounded-editorial border border-mist bg-canvas p-3 text-sm focus:border-ink focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="border border-mist bg-surface p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-ink">Pilihan Kurir</h2>
            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {COURIER_OPTIONS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCourierId(c.id)}
                  className={`flex items-center justify-between rounded-editorial border p-4 text-left text-xs transition-colors ${
                    courierId === c.id
                      ? "border-ink bg-yolk-soft"
                      : "border-mist bg-canvas hover:border-ink"
                  }`}
                >
                  <div>
                    <p className="font-bold text-ink">
                      {c.name} {c.service}
                    </p>
                    <p className="mt-0.5 text-slate">{c.etd}</p>
                  </div>
                  <span className="font-bold tabular-nums text-ink">{formatIDR(c.price)}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <aside className="lg:col-span-5">
          <div className="sticky top-28 border border-ink bg-surface p-6">
            <h2 className="font-display text-xl font-bold text-ink">
              Ringkasan Pesanan ({cartCount} pcs)
            </h2>
            <ul className="mt-4 divide-y divide-mist">
              {cart.map((item) => (
                <li key={item.key} className="flex gap-3 py-3">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-16 w-14 shrink-0 bg-[#F2F2EF] object-cover"
                  />
                  <div className="flex flex-1 items-center justify-between gap-2 text-xs">
                    <div>
                      <p className="font-bold text-ink">{item.name}</p>
                      <p className="text-slate">
                        Ukuran {item.size} × {item.quantity}
                      </p>
                    </div>
                    <span className="font-semibold tabular-nums text-ink">
                      {formatIDR(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>

            {/* Promo Code Input */}
            <div className="mt-4 border-t border-mist pt-4">
              <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink">
                <Tag className="h-3.5 w-3.5" /> Kode Promo / Penawaran
              </label>
              <div className="mt-2 flex gap-2">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                  placeholder="Mis: YOLKWELCOME"
                  className="flex-1 rounded-editorial border border-mist bg-canvas px-3 py-2 font-mono text-xs font-semibold uppercase text-ink focus:border-ink focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  className="rounded-editorial bg-ink px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-yolk hover:text-ink"
                >
                  Pakai
                </button>
              </div>
              {promoError && (
                <p className="mt-1.5 text-[11px] font-semibold text-red-600">{promoError}</p>
              )}
              {appliedPromoCode && promoResult.valid && (
                <p className="mt-1.5 text-[11px] font-semibold text-emerald-700">
                  Kode {appliedPromoCode} aktif (−{formatIDR(promoDiscount)})
                </p>
              )}
            </div>

            <dl className="mt-4 space-y-2 border-t border-mist pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate">Subtotal</dt>
                <dd className="tabular-nums text-ink">{formatIDR(cartSubtotal)}</dd>
              </div>
              {cartDiscount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <dt>Diskon Grosir ({Math.round(discountRate * 100)}%)</dt>
                  <dd className="tabular-nums">-{formatIDR(cartDiscount)}</dd>
                </div>
              )}
              {promoDiscount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <dt>Promo ({appliedPromoCode})</dt>
                  <dd className="tabular-nums">-{formatIDR(promoDiscount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-slate">Ongkir ({selectedCourier.name})</dt>
                <dd className="tabular-nums text-ink">{formatIDR(selectedCourier.price)}</dd>
              </div>
              <div className="flex justify-between border-t border-mist pt-3 font-display text-lg font-bold text-ink">
                <dt>Total Bayar</dt>
                <dd className="tabular-nums">{formatIDR(grandTotal)}</dd>
              </div>
            </dl>

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-editorial bg-ink py-4 text-xs font-bold uppercase tracking-widest text-white transition-colors hover:bg-yolk hover:text-ink"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Memproses...
                </>
              ) : (
                <>
                  Buat Pesanan & Pilih Pembayaran
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
}
