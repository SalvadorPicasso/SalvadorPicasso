"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, MessageCircle, ShoppingBag, X } from "lucide-react";
import { useYolkStore } from "@/components/YolkStoreProvider";
import { SITE, buildWhatsAppUrl } from "@/lib/site";

const NAV_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/koleksi", label: "Koleksi" },
  { href: "/custom", label: "Custom" },
];

export function Navbar() {
  const pathname = usePathname();
  const { cartCount, setCartOpen } = useYolkStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const quickWaUrl = buildWhatsAppUrl(
    `Halo ${SITE.name}, saya mau tanya info pemesanan jersey.`
  );

  return (
    <header className="sticky top-0 z-50 border-b border-mist bg-canvas/95 backdrop-blur-md">
      {/* Thin promo bar */}
      <div className="bg-ink text-[11px] font-medium tracking-wide text-zinc-200">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-yolk" />
            <span>Diskon Grosir Tim hingga 18% · Pesan Langsung via WhatsApp</span>
          </div>
          <a
            href={quickWaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden text-yolk underline-offset-4 hover:underline sm:inline"
          >
            Chat WA →
          </a>
        </div>
      </div>

      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Wordmark */}
        <Link
          href="/"
          className="group flex items-center gap-2.5 focus:outline-none"
          aria-label={`${SITE.name} Beranda`}
        >
          <span className="relative flex h-7 w-7 items-center justify-center bg-ink transition-transform duration-300 group-hover:scale-105">
            <span className="font-hero text-base leading-none text-yolk">F</span>
          </span>
          <span className="font-hero text-2xl font-normal uppercase tracking-[0.06em] text-ink">
            {SITE.name}
          </span>
        </Link>

        {/* Desktop Links — 3 core menus */}
        <div className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname === link.href || pathname.startsWith(`${link.href}/`);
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
          <a
            href={quickWaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-1.5 rounded-editorial bg-ink px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-yolk hover:text-white sm:inline-flex"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            Order WA
          </a>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-editorial border border-mist bg-white text-ink transition-colors hover:border-ink"
            aria-label="Buka keranjang belanja"
          >
            <ShoppingBag className="h-4 w-4" strokeWidth={1.75} />
            {cartCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-yolk px-1 text-[10px] font-bold text-white">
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
          <div className="mt-4">
            <a
              href={quickWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="flex w-full items-center justify-center gap-2 rounded-editorial bg-ink py-3 text-sm font-semibold uppercase tracking-wider text-white"
            >
              <MessageCircle className="h-4 w-4" />
              Chat WhatsApp
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
