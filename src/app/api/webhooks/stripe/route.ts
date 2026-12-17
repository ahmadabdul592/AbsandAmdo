import { NextResponse } from "next/server";
import { markOrderPaid } from "@/lib/db";
import { verifyStripeWebhook } from "@/lib/stripe";

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "Webhook is not configured." }, { status: 400 });
  }
  const payload = await req.text();
  const signature = req.headers.get("stripe-signature");
  if (!verifyStripeWebhook(payload, signature, secret)) {
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }
  try {
    const event = JSON.parse(payload) as {
      type: string;
      data: {
        object: {
          id?: string;
          payment_status?: string;
          metadata?: { order_number?: string };
        };
      };
    };
    if (event.type === "checkout.session.completed") {
      const session = event.data.object;
      const orderNumber = session.metadata?.order_number;
      if (orderNumber && session.payment_status === "paid") {
        markOrderPaid(orderNumber, "stripe", session.id || "");
      }
    }
    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }
}
