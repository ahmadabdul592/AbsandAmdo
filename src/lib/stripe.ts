import crypto from "node:crypto";

export function stripeEnabled(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

function secretKey(): string {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("Stripe is not configured");
  return key;
}

async function stripeRequest<T = Record<string, unknown>>(
  path: string,
  options: { method?: string; body?: URLSearchParams } = {},
): Promise<T> {
  const res = await fetch(`https://api.stripe.com/v1${path}`, {
    method: options.method || "GET",
    headers: {
      Authorization: `Bearer ${secretKey()}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: options.body,
    cache: "no-store",
  });
  const json = (await res.json()) as T & {
    error?: { message?: string };
  };
  if (!res.ok) {
    throw new Error(json?.error?.message || "Stripe request failed");
  }
  return json;
}

export interface StripeSession {
  id: string;
  url: string;
  payment_status: string;
  metadata?: Record<string, string>;
  customer_details?: { email?: string | null };
}

export async function createStripeCheckoutSession(input: {
  orderNumber: string;
  items: { name: string; variant: string; price: number; quantity: number }[];
  shippingMethod: "standard" | "express";
  shippingAmount: number;
  discountAmount: number;
  customerEmail: string;
  successUrl: string;
  cancelUrl: string;
}): Promise<StripeSession> {
  const body = new URLSearchParams();
  body.set("mode", "payment");
  body.set("success_url", input.successUrl);
  body.set("cancel_url", input.cancelUrl);
  body.set("customer_email", input.customerEmail);
  body.set("metadata[order_number]", input.orderNumber);
  body.set("payment_intent_data[metadata][order_number]", input.orderNumber);
  body.set("billing_address_collection", "auto");

  input.items.forEach((item, i) => {
    const label = item.variant ? `${item.name} — ${item.variant}` : item.name;
    body.set(`line_items[${i}][quantity]`, String(item.quantity));
    body.set(`line_items[${i}][price_data][currency]`, "gbp");
    body.set(`line_items[${i}][price_data][unit_amount]`, String(item.price));
    body.set(`line_items[${i}][price_data][product_data][name]`, label);
  });

  const shippingLabel =
    input.shippingMethod === "express"
      ? "Express UK delivery (next working day)"
      : "Standard UK delivery (2–4 working days)";
  body.set("shipping_options[0][shipping_rate_data][type]", "fixed_amount");
  body.set("shipping_options[0][shipping_rate_data][display_name]", shippingLabel);
  body.set(
    "shipping_options[0][shipping_rate_data][fixed_amount][amount]",
    String(input.shippingAmount),
  );
  body.set("shipping_options[0][shipping_rate_data][fixed_amount][currency]", "gbp");

  if (input.discountAmount > 0) {
    const coupon = await stripeRequest<{ id: string }>("/coupons", {
      method: "POST",
      body: new URLSearchParams({
        amount_off: String(input.discountAmount),
        currency: "gbp",
        duration: "once",
        name: "Order discount",
      }),
    });
    body.set("discounts[0][coupon]", coupon.id);
  }

  return stripeRequest<StripeSession>("/checkout/sessions", {
    method: "POST",
    body,
  });
}

export async function retrieveStripeSession(
  sessionId: string,
): Promise<StripeSession> {
  return stripeRequest<StripeSession>(
    `/checkout/sessions/${encodeURIComponent(sessionId)}`,
  );
}

export function verifyStripeWebhook(
  payload: string,
  signatureHeader: string | null,
  webhookSecret: string,
): boolean {
  if (!signatureHeader) return false;
  const parts = signatureHeader.split(",").map((p) => p.split("="));
  const timestamp = parts.find((p) => p[0] === "t")?.[1];
  const signatures = parts.filter((p) => p[0] === "v1").map((p) => p[1]);
  if (!timestamp || signatures.length === 0) return false;
  const age = Math.abs(Date.now() / 1000 - Number(timestamp));
  if (!Number.isFinite(age) || age > 300) return false;
  const expected = crypto
    .createHmac("sha256", webhookSecret)
    .update(`${timestamp}.${payload}`)
    .digest("hex");
  return signatures.some((sig) => {
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  });
}
