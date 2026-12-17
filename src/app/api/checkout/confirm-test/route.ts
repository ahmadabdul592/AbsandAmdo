import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getOrderByNumber, markOrderPaid } from "@/lib/db";

function safeEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { orderNumber?: string; token?: string };
    const orderNumber = String(body.orderNumber || "");
    const token = String(body.token || "");
    const order = getOrderByNumber(orderNumber);
    if (!order || !token || !safeEqual(order.accessToken, token)) {
      return NextResponse.json({ error: "This payment link is not valid." }, { status: 404 });
    }
    if (order.paymentProvider !== "test") {
      return NextResponse.json({ error: "This order uses a different payment provider." }, { status: 400 });
    }
    if (order.status === "cancelled") {
      return NextResponse.json({ error: "This order was cancelled." }, { status: 400 });
    }
    if (order.paymentStatus !== "paid") {
      markOrderPaid(orderNumber, "test", `test_${Date.now()}`);
    }
    return NextResponse.json({
      ok: true,
      redirectUrl: `/checkout/success?order=${encodeURIComponent(orderNumber)}&token=${token}`,
    });
  } catch {
    return NextResponse.json({ error: "Payment could not be completed." }, { status: 500 });
  }
}
