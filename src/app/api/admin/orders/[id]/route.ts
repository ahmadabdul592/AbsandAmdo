import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getDb, getOrderById, markOrderPaid } from "@/lib/db";
import { ORDER_STATUSES } from "@/lib/utils";
import type { OrderStatus, PaymentStatus } from "@/lib/types";

const PAYMENT_STATUSES: PaymentStatus[] = ["unpaid", "paid", "refunded", "failed"];

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }
  const { id } = await params;
  const order = getOrderById(Number(id));
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  return NextResponse.json({ order });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }
  const { id: idRaw } = await params;
  const id = Number(idRaw);
  let current = getOrderById(id);
  if (!current) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }
  let body: { status?: string; paymentStatus?: string };
  try {
    body = (await req.json()) as { status?: string; paymentStatus?: string };
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const status =
    body.status && (ORDER_STATUSES as readonly string[]).includes(body.status)
      ? (body.status as OrderStatus)
      : null;
  const paymentStatus =
    body.paymentStatus && PAYMENT_STATUSES.includes(body.paymentStatus as PaymentStatus)
      ? (body.paymentStatus as PaymentStatus)
      : null;

  if (!status && !paymentStatus) {
    return NextResponse.json({ error: "Nothing to update." }, { status: 400 });
  }

  if (paymentStatus === "paid" && current.paymentStatus !== "paid") {
    const paid = markOrderPaid(
      current.orderNumber,
      current.paymentProvider,
      current.paymentRef || `manual_${Date.now()}`,
    );
    if (paid) current = paid;
  }

  const sets: string[] = [];
  const values: (string | number)[] = [];
  if (status) {
    sets.push("status = ?");
    values.push(status);
  }
  if (paymentStatus && paymentStatus !== "paid") {
    sets.push("payment_status = ?");
    values.push(paymentStatus);
  }
  sets.push("updated_at = ?");
  values.push(new Date().toISOString());
  values.push(id);
  getDb().prepare(`UPDATE orders SET ${sets.join(", ")} WHERE id = ?`).run(...values);

  return NextResponse.json({ ok: true, order: getOrderById(id) });
}
