"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ShoppingBag, User, X } from "lucide-react";
import { useYolkStore } from "@/components/YolkStoreProvider";

const NAV_LINKS = [
  { href: "/koleksi", label: "Koleksi" },
  { href: "/custom", label: "Custom Jersey" },
  { href: "/lacak", label: "Lacak Pesanan" },
  { href: "/admin", label: "Studio Admin" },
];

export function Navbar() {
  const pathname = usePathname();
  const { cartCount, setCartOpen, currentUser, getOffersForMember } = useYolkStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const offersCount = currentUser ? getOffersForMember(currentUser.id).length : 0;

  return (
    <header className="sticky top-0 z-50 border-b border-mist bg-canvas/90 backdrop-blur-md">
      {/* Thin editorial ticker bar */}
      <div className="bg-ink text-[11px] font-medium tracking-wide text-zinc-200">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-yolk" />
            <span>Diskon Grosir Tim hingga 18% · Dukung DP 50% & QRIS Otomatis</span>
          </div>
          <Link
            href="/custom"
            className="hidden text-yolk underline-offset-4 hover:underline sm:inline"
          >
            Unggah Sketsa Desain →
          </Link>
        </div>
      </div>

      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Wordmark */}
        <Link
          href="/"
          className="group flex items-center gap-2.5 focus:outline-none"
          aria-label="Yolk Beranda"
        >
          <span className="relative flex h-7 w-7 items-center justify-center rounded-full bg-ink transition-transform duration-300 group-hover:scale-105">
            <span className="h-3.5 w-3.5 rounded-full bg-yolk transition-transform duration-300 group-hover:scale-110" />
          </span>
          <span className="font-hero text-2xl font-normal uppercase tracking-[0.04em] text-ink">
            Yolk
          </span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((link) => {
            const active =
              pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative text-sm font-medium transition-colors ${
                  active ? "text-ink" : "text-slate hover:text-ink"
                }`}
              >
                {link.label}
                {active && (
                  <span className="absolute -bottom-[21px] left-0 right-0 h-[2px] bg-ink" />
                )}
              </Link>
            );
          })}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2.5">
          {currentUser ? (
            <Link
              href="/akun"
              className="hidden items-center gap-2 rounded-editorial border border-ink bg-surface px-3 py-2 text-xs font-bold text-ink transition-colors hover:bg-yolk-soft sm:inline-flex"
            >
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span>{currentUser.name.split(" ")[0]}</span>
              {offersCount > 0 && (
                <span className="rounded-full bg-yolk px-1.5 py-0.5 text-[10px] font-bold text-ink">
                  {offersCount}
                </span>
              )}
            </Link>
          ) : (
            <Link
              href="/masuk"
              className="hidden items-center gap-1.5 rounded-editorial border border-mist bg-white px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-ink transition-colors hover:border-ink sm:inline-flex"
            >
              <User className="h-3.5 w-3.5" />
              Masuk
            </Link>
          )}

          <Link
            href="/custom"
            className="hidden rounded-editorial bg-ink px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-yolk hover:text-ink lg:inline-flex"
          >
            Buat Custom
          </Link>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-editorial border border-mist bg-white text-ink transition-colors hover:border-ink"
            aria-label="Buka keranjang belanja"
          >
            <ShoppingBag className="h-4 w-4" strokeWidth={1.75} />
            {cartCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-yolk px-1 text-[10px] font-bold text-ink">
                {cartCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-editorial border border-mist bg-white text-ink md:hidden"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="border-t border-mist bg-surface px-4 pb-6 pt-3 md:hidden">
          <div className="flex flex-col divide-y divide-mist">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-3.5 text-base font-medium text-ink"
              >
                {link.label}
              </Link>
            ))}
          </div>
          <div className="mt-4 flex flex-col gap-2">
            <Link
              href={currentUser ? "/akun" : "/masuk"}
              onClick={() => setMobileOpen(false)}
              className="flex w-full items-center justify-center gap-2 rounded-editorial border border-ink py-3 text-sm font-semibold uppercase tracking-wider text-ink"
            >
              {currentUser
                ? `Akun ${currentUser.name.split(" ")[0]} (${offersCount} Penawaran)`
                : "Masuk / Daftar Member"}
            </Link>
            <Link
              href="/custom"
              onClick={() => setMobileOpen(false)}
              className="flex w-full items-center justify-center rounded-editorial bg-ink py-3 text-sm font-semibold uppercase tracking-wider text-white"
            >
              Buat Custom Jersey
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
