import { NextResponse } from "next/server";
import { getOrderByNumber } from "@/lib/db";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ orderNumber: string }> },
) {
  const { orderNumber } = await params;
  const { searchParams } = new URL(req.url);
  const email = (searchParams.get("email") || "").trim().toLowerCase();
  const order = getOrderByNumber(orderNumber.trim().toUpperCase());
  if (!order || !email || order.email.toLowerCase() !== email) {
    return NextResponse.json(
      { error: "We could not find an order with that number and email address." },
      { status: 404 },
    );
  }
  const { accessToken: _hidden, ...safe } = order;
  return NextResponse.json({ order: safe });
}
