import { OrderStatus, PaymentMethod } from "@/types/yolk";

export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

export function assetPath(src: string): string {
  if (!src) return src;
  if (
    src.startsWith("data:") ||
    src.startsWith("http://") ||
    src.startsWith("https://")
  ) {
    return src;
  }
  if (BASE_PATH && src.startsWith("/") && !src.startsWith(`${BASE_PATH}/`)) {
    return `${BASE_PATH}${src}`;
  }
  return src;
}

export function formatIDR(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDateID(iso: string): string {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function generateOrderId(): string {
  const year = new Date().getFullYear();
  const suffix = Math.floor(100 + Math.random() * 900);
  return `YLK-${year}-${suffix}`;
}

export function getBulkDiscountRate(quantity: number): number {
  if (quantity >= 30) return 0.18;
  if (quantity >= 15) return 0.12;
  if (quantity >= 10) return 0.08;
  return 0;
}

export function getCustomUnitPrice(basePrice: number, surcharge: number): number {
  return basePrice + surcharge;
}

export const PAYMENT_METHOD_LABELS: Record<
  PaymentMethod,
  { label: string; short: string; group: "QRIS" | "Virtual Account" | "Transfer Bank"; prefix?: string }
> = {
  qris: {
    label: "QRIS (Semua E-Wallet & M-Banking)",
    short: "QRIS",
    group: "QRIS",
  },
  va_bca: {
    label: "BCA Virtual Account",
    short: "BCA VA",
    group: "Virtual Account",
    prefix: "8277 0812",
  },
  va_mandiri: {
    label: "Mandiri Virtual Account",
    short: "Mandiri VA",
    group: "Virtual Account",
    prefix: "8801 0813",
  },
  va_bni: {
    label: "BNI Virtual Account",
    short: "BNI VA",
    group: "Virtual Account",
    prefix: "9880 4120",
  },
  va_bri: {
    label: "BRI Virtual Account",
    short: "BRI VA",
    group: "Virtual Account",
    prefix: "7741 9012",
  },
  bank_transfer: {
    label: "Transfer Bank Manual (BCA / Mandiri)",
    short: "Transfer Bank",
    group: "Transfer Bank",
    prefix: "6040 8821 9910",
  },
};

export function generateVaNumber(method: PaymentMethod, orderId: string): string {
  const digits = orderId.replace(/\D/g, "").padEnd(6, "4").slice(-6);
  const meta = PAYMENT_METHOD_LABELS[method];
  if (!meta.prefix) return "";
  return `${meta.prefix} ${digits}`;
}

export const STATUS_BADGE_STYLES: Record<OrderStatus, string> = {
  "Menunggu Eksekusi Desain": "bg-amber-100 text-amber-900 border-amber-300",
  "Review Desain": "bg-yolk text-ink border-yolk-deep",
  Revisi: "bg-orange-100 text-orange-900 border-orange-300",
  Disetujui: "bg-emerald-100 text-emerald-900 border-emerald-300",
  "Menunggu Pembayaran": "bg-zinc-900 text-white border-zinc-900",
  Produksi: "bg-blue-100 text-blue-900 border-blue-300",
  Pengiriman: "bg-indigo-100 text-indigo-900 border-indigo-300",
  Selesai: "bg-emerald-600 text-white border-emerald-700",
};

export const EXTRA_REVISION_FEE = 35000;
export const MAX_FREE_REVISIONS = 2;
