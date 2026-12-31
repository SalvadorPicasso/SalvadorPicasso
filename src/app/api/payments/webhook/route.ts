import { NextRequest, NextResponse } from "next/server";
import { generateVaNumber, PAYMENT_METHOD_LABELS } from "@/lib/format";
import { updateOrder } from "@/lib/server-db";
import { Order, PaymentMethod, PaymentScheme } from "@/types/yolk";

/**
 * Simulated Payment Gateway Webhook (Midtrans / Xendit style)
 * Verifies either DP 50%, full upfront payment, or remaining settlement.
 */
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      orderId: string;
      method: PaymentMethod;
      scheme: PaymentScheme;
      paymentKind: "dp" | "full" | "settlement";
    };

    if (!body.orderId || !body.method) {
      return NextResponse.json(
        { error: "orderId dan method wajib diisi." },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const referenceId = `WH-${body.method.toUpperCase().replace("_", "")}-${Math.floor(
      100000 + Math.random() * 900000
    )}`;
    const methodLabel = PAYMENT_METHOD_LABELS[body.method]?.short ?? body.method;

    const updated = updateOrder(body.orderId, (prev: Order): Order => {
      const isDp = body.paymentKind === "dp";
      const isSettlement = body.paymentKind === "settlement";

      const dpAmount = Math.round(prev.total * 0.5);
      const paidAmount = isDp ? dpAmount : prev.total;
      const remainingAmount = isDp ? prev.total - dpAmount : 0;
      const nextPaymentStatus = isDp ? "dp_paid" : "paid";
      const nextOrderStatus = isSettlement
        ? prev.status === "Produksi"
          ? "Pengiriman"
          : prev.status
        : "Produksi";

      const note = isDp
        ? `Webhook ${methodLabel} (${referenceId}): DP 50% terverifikasi otomatis. Pesanan masuk antrean Produksi.`
        : isSettlement
        ? `Webhook ${methodLabel} (${referenceId}): Pelunasan 50% diterima. Pesanan siap dikirim.`
        : `Webhook ${methodLabel} (${referenceId}): Pembayaran lunas terverifikasi otomatis. Pesanan masuk tahap Produksi.`;

      return {
        ...prev,
        status: nextOrderStatus,
        updatedAt: now,
        payment: {
          ...prev.payment,
          scheme: body.scheme || prev.payment.scheme,
          method: body.method,
          status: nextPaymentStatus,
          dpAmount,
          paidAmount,
          remainingAmount,
          vaNumber:
            body.method === "qris"
              ? undefined
              : generateVaNumber(body.method, prev.id),
          referenceId,
          dpPaidAt: isDp ? now : prev.payment.dpPaidAt,
          paidAt: isDp ? prev.payment.paidAt : now,
        },
        timeline: [
          ...prev.timeline,
          {
            status: nextOrderStatus,
            timestamp: now,
            note,
          },
        ],
      };
    });

    if (!updated) {
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan untuk webhook." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      verified: true,
      referenceId,
      order: updated,
    });
  } catch {
    return NextResponse.json(
      { error: "Gagal memproses webhook pembayaran." },
      { status: 500 }
    );
  }
}
