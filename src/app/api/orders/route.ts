import { NextRequest, NextResponse } from "next/server";
import { createOrder, listOrders } from "@/lib/server-db";
import { Order } from "@/types/yolk";

export async function GET() {
  const orders = listOrders();
  return NextResponse.json({ orders });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Order;
    if (!body || !body.id || !body.customer?.name) {
      return NextResponse.json(
        { error: "Data pesanan tidak lengkap." },
        { status: 400 }
      );
    }
    const created = createOrder(body);
    return NextResponse.json({ order: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Gagal memproses pesanan." },
      { status: 500 }
    );
  }
}
