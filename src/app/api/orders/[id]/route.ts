import { NextRequest, NextResponse } from "next/server";
import { EXTRA_REVISION_FEE } from "@/lib/format";
import { getOrder, updateOrder } from "@/lib/server-db";
import { Order, OrderStatus } from "@/types/yolk";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const order = getOrder(id);
  if (!order) {
    return NextResponse.json(
      { error: "Pesanan tidak ditemukan." },
      { status: 404 }
    );
  }
  return NextResponse.json({ order });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  try {
    const payload = (await req.json()) as {
      action:
        | "upload_mockup"
        | "approve_design"
        | "request_revision"
        | "update_status"
        | "set_payment_scheme";
      mockupFrontUrl?: string;
      mockupBackUrl?: string;
      comment?: string;
      status?: OrderStatus;
      trackingNumber?: string;
      note?: string;
      scheme?: "full" | "dp50";
    };

    const now = new Date().toISOString();

    const updated = updateOrder(id, (prev: Order): Order => {
      if (payload.action === "upload_mockup" && prev.customSpec) {
        return {
          ...prev,
          status: "Review Desain",
          updatedAt: now,
          customSpec: {
            ...prev.customSpec,
            mockupFrontUrl: payload.mockupFrontUrl ?? prev.customSpec.mockupFrontUrl,
            mockupBackUrl: payload.mockupBackUrl ?? prev.customSpec.mockupBackUrl,
            mockupUpdatedAt: now,
          },
          timeline: [
            ...prev.timeline,
            {
              status: "Review Desain",
              timestamp: now,
              note:
                payload.note ||
                "Desainer Yolk mengunggah mockup depan & belakang terbaru untuk ditinjau.",
            },
          ],
        };
      }

      if (payload.action === "approve_design") {
        return {
          ...prev,
          status: "Menunggu Pembayaran",
          updatedAt: now,
          timeline: [
            ...prev.timeline,
            {
              status: "Disetujui",
              timestamp: now,
              note: "Desain disetujui pembeli. Siap melanjutkan ke pembayaran.",
            },
            {
              status: "Menunggu Pembayaran",
              timestamp: now,
              note: "Silakan pilih skema DP 50% atau Lunas melalui QRIS / Virtual Account.",
            },
          ],
        };
      }

      if (payload.action === "request_revision" && prev.customSpec) {
        const nextRound = prev.customSpec.revisionCount + 1;
        const isPaidExtra = nextRound > prev.customSpec.maxFreeRevisions;
        const addedFee = isPaidExtra ? EXTRA_REVISION_FEE : 0;
        const nextRevisionFee = prev.revisionFee + addedFee;
        const nextTotal = prev.total + addedFee;
        const nextRemaining = nextTotal - prev.payment.paidAmount;

        return {
          ...prev,
          status: "Revisi",
          updatedAt: now,
          revisionFee: nextRevisionFee,
          total: nextTotal,
          payment: {
            ...prev.payment,
            totalAmount: nextTotal,
            dpAmount: Math.round(nextTotal * 0.5),
            remainingAmount: nextRemaining,
          },
          customSpec: {
            ...prev.customSpec,
            revisionCount: nextRound,
            revisionNotes: [
              ...prev.customSpec.revisionNotes,
              {
                id: `rev-${Date.now()}`,
                round: nextRound,
                comment: payload.comment || "Mohon penyesuaian detail warna dan posisi logo.",
                createdAt: now,
                author: "buyer",
                isPaidExtra,
              },
            ],
          },
          timeline: [
            ...prev.timeline,
            {
              status: "Revisi",
              timestamp: now,
              note: `Pembeli meminta revisi #${nextRound}${
                isPaidExtra ? " (biaya revisi tambahan Rp35.000)" : " (gratis)"
              }: "${payload.comment || "-"}"`,
            },
          ],
        };
      }

      if (payload.action === "set_payment_scheme" && payload.scheme) {
        return {
          ...prev,
          updatedAt: now,
          payment: {
            ...prev.payment,
            scheme: payload.scheme,
          },
        };
      }

      if (payload.action === "update_status" && payload.status) {
        return {
          ...prev,
          status: payload.status,
          trackingNumber: payload.trackingNumber ?? prev.trackingNumber,
          updatedAt: now,
          timeline: [
            ...prev.timeline,
            {
              status: payload.status,
              timestamp: now,
              note:
                payload.note ||
                (payload.trackingNumber
                  ? `Status diperbarui ke ${payload.status} (Resi: ${payload.trackingNumber}).`
                  : `Status diperbarui oleh admin menjadi ${payload.status}.`),
            },
          ],
        };
      }

      return prev;
    });

    if (!updated) {
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ order: updated });
  } catch {
    return NextResponse.json(
      { error: "Gagal memperbarui pesanan." },
      { status: 500 }
    );
  }
}
