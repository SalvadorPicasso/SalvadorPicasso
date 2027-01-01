"use client";

import React from "react";
import Link from "next/link";
import { MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useYolkStore } from "@/components/YolkStoreProvider";
import { formatIDR, getBulkDiscountRate } from "@/lib/format";
import { SITE, buildWhatsAppUrl } from "@/lib/site";

export function SlideOverCart() {
  const {
    cart,
    cartCount,
    cartSubtotal,
    cartDiscount,
    cartTotal,
    isCartOpen,
    setCartOpen,
    updateCartQty,
    removeFromCart,
    clearCart,
  } = useYolkStore();

  if (!isCartOpen) return null;

  const currentRate = getBulkDiscountRate(cartCount);
  const nextThreshold = cartCount < 10 ? 10 : cartCount < 15 ? 15 : cartCount < 30 ? 30 : null;
  const remainingForTier = nextThreshold ? nextThreshold - cartCount : 0;

  const buildOrderMessage = () => {
    const lines = [
      `Halo ${SITE.name}, saya ingin memesan jersey berikut:`,
      "",
      ...cart.map(
        (item, i) =>
          `${i + 1}. ${item.name} (${item.category})\n   Ukuran: ${item.size} | Bahan: ${item.fabric} | Qty: ${item.quantity} pcs\n   Subtotal: ${formatIDR(item.unitPrice * item.quantity)}`
      ),
      "",
      `Subtotal: ${formatIDR(cartSubtotal)}`,
      ...(cartDiscount > 0
        ? [`Diskon Grosir (${Math.round(currentRate * 100)}%): -${formatIDR(cartDiscount)}`]
        : []),
      `Estimasi Total: ${formatIDR(cartTotal)} (belum termasuk ongkir)`,
      "",
      "Mohon info ketersediaan stok & total beserta ongkirnya. Terima kasih!",
    ];
    return lines.join("\n");
  };

  return (
    <div className="fixed inset-0 z-[90] flex justify-end">
      {/* Backdrop */}
      <button
        type="button"
        onClick={() => setCartOpen(false)}
        className="fixed inset-0 bg-ink/45 backdrop-blur-[2px] transition-opacity"
        aria-label="Tutup keranjang"
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-surface shadow-2xl">
        <div className="flex items-center justify-between border-b border-mist px-6 py-5">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-ink" />
            <h2 className="font-display text-lg font-bold tracking-tight text-ink">
              Keranjang ({cartCount})
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {cart.length > 0 && (
              <button
                type="button"
                onClick={clearCart}
                className="text-xs font-medium text-slate underline-offset-4 hover:text-red-600 hover:underline"
              >
                Kosongkan
              </button>
            )}
            <button
              type="button"
              onClick={() => setCartOpen(false)}
              className="flex h-8 w-8 items-center justify-center rounded-editorial text-slate transition-colors hover:bg-mist hover:text-ink"
              aria-label="Tutup panel"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Wholesale tier progress nudge */}
        {cart.length > 0 && (
          <div className="border-b border-mist bg-yolk-soft px-6 py-3 text-xs text-ink">
            {nextThreshold ? (
              <p>
                Tambah <span className="font-bold">{remainingForTier} pcs</span> lagi untuk
                diskon grosir tim{" "}
                <span className="font-bold">
                  {nextThreshold === 10 ? "8%" : nextThreshold === 15 ? "12%" : "18%"}
                </span>
                .
              </p>
            ) : (
              <p className="font-semibold">
                Diskon grosir maksimal 18% aktif untuk pesanan ini.
              </p>
            )}
          </div>
        )}

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-mist text-slate">
                <ShoppingBag className="h-6 w-6" />
              </div>
              <p className="font-display text-lg font-semibold text-ink">
                Keranjang masih kosong
              </p>
              <p className="mt-1 max-w-xs text-sm text-slate">
                Pilih jersey ready stock dari koleksi atau isi form custom untuk tim kamu.
              </p>
              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                <Link
                  href="/koleksi"
                  onClick={() => setCartOpen(false)}
                  className="inline-flex items-center justify-center rounded-editorial bg-ink px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-yolk hover:text-white"
                >
                  Lihat Koleksi
                </Link>
                <Link
                  href="/custom"
                  onClick={() => setCartOpen(false)}
                  className="inline-flex items-center justify-center rounded-editorial border border-ink px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-ink hover:bg-ink hover:text-white"
                >
                  Pesan Custom
                </Link>
              </div>
            </div>
          ) : (
            <ul className="divide-y divide-mist">
              {cart.map((item) => (
                <li key={item.key} className="flex gap-4 py-4 first:pt-0">
                  <div className="relative h-24 w-20 shrink-0 overflow-hidden bg-[#F2F2EF]">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/produk/${item.slug}`}
                          onClick={() => setCartOpen(false)}
                          className="font-display text-sm font-semibold text-ink hover:underline"
                        >
                          {item.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.key)}
                          className="text-slate hover:text-red-600"
                          aria-label={`Hapus ${item.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="mt-0.5 text-xs text-slate">
                        {item.category} · Ukuran {item.size} · {item.fabric}
                      </p>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center border border-mist">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.key, item.quantity - 1)}
                          className="flex h-7 w-7 items-center justify-center text-ink hover:bg-mist"
                          aria-label="Kurangi jumlah"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-8 text-center text-xs font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.key, item.quantity + 1)}
                          className="flex h-7 w-7 items-center justify-center text-ink hover:bg-mist"
                          aria-label="Tambah jumlah"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <p className="text-sm font-semibold tabular-nums text-ink">
                        {formatIDR(item.unitPrice * item.quantity)}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Summary Footer — Direct WhatsApp Checkout */}
        {cart.length > 0 && (
          <div className="border-t border-mist bg-canvas px-6 py-5">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-slate">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatIDR(cartSubtotal)}</span>
              </div>
              {cartDiscount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Diskon Grosir ({Math.round(currentRate * 100)}%)</span>
                  <span className="tabular-nums">-{formatIDR(cartDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-mist pt-2 font-display text-base font-bold text-ink">
                <span>Estimasi Total</span>
                <span className="tabular-nums">{formatIDR(cartTotal)}</span>
              </div>
            </div>
            <p className="mt-1 text-[11px] text-slate">
              Detail pesanan akan otomatis disiapkan ke WhatsApp {SITE.name}.
            </p>
            <a
              href={buildWhatsAppUrl(buildOrderMessage())}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-editorial bg-emerald-600 py-3.5 text-sm font-semibold uppercase tracking-wider text-white transition-colors hover:bg-emerald-700"
            >
              <MessageCircle className="h-4 w-4" />
              Pesan via WhatsApp
            </a>
          </div>
        )}
      </aside>
    </div>
  );
}
