import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { SHIPPING } from "@/lib/config";
import {
  generateOrderNumber,
  getCoupon,
  getDb,
  getProductById,
} from "@/lib/db";
import { createStripeCheckoutSession, stripeEnabled } from "@/lib/stripe";
import { getCustomerSessionEmail } from "@/lib/customerAuth";
import type { ShippingMethod } from "@/lib/types";

interface RawItem {
  productId?: number;
  variant?: string;
  quantity?: number;
}

interface CheckoutBody {
  customer?: Record<string, unknown>;
  items?: RawItem[];
  shippingMethod?: string;
  discountCode?: string;
}

export async function POST(req: Request) {
  let body: CheckoutBody;
  try {
    body = (await req.json()) as CheckoutBody;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const c = body.customer || {};
  const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const customer = {
    name: str(c.name),
    email: str(c.email).toLowerCase(),
    phone: str(c.phone),
    address1: str(c.address1),
    address2: str(c.address2),
    city: str(c.city),
    postcode: str(c.postcode).toUpperCase(),
    country: str(c.country) || "United Kingdom",
    notes: str(c.notes),
  };

  if (customer.name.length < 2) {
    return NextResponse.json({ error: "Enter your full name." }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  const sessionEmail = await getCustomerSessionEmail();
  if (!sessionEmail || sessionEmail !== customer.email) {
    return NextResponse.json(
      { error: "Sign in to your account before checkout." },
      { status: 401 },
    );
  }
  if (!customer.address1 || !customer.city || !customer.postcode) {
    return NextResponse.json(
      { error: "Enter your street address, town or city, and postcode." },
      { status: 400 },
    );
  }

  const shippingMethod: ShippingMethod =
    body.shippingMethod === "express" ? "express" : "standard";

  const rawItems = Array.isArray(body.items) ? body.items : [];
  if (rawItems.length === 0) {
    return NextResponse.json({ error: "Your bag is empty." }, { status: 400 });
  }
  if (rawItems.length > 40) {
    return NextResponse.json({ error: "Too many items in one order." }, { status: 400 });
  }

  const db = getDb();
  const lineItems: {
    productId: number;
    name: string;
    variant: string;
    price: number;
    quantity: number;
    image: string;
  }[] = [];

  for (const raw of rawItems) {
    const product = getProductById(Number(raw.productId));
    if (!product || !product.active) {
      return NextResponse.json(
        { error: "One of your items is no longer available. Refresh your bag." },
        { status: 400 },
      );
    }
    const variantLabel = typeof raw.variant === "string" ? raw.variant : "";
    const variant = product.variants.find((v) => v.label === variantLabel);
    if (!variant) {
      return NextResponse.json(
        { error: `Choose an available option for ${product.name}.` },
        { status: 400 },
      );
    }
    const quantity = Math.floor(Number(raw.quantity) || 0);
    if (quantity < 1) {
      return NextResponse.json({ error: "Item quantity must be at least 1." }, { status: 400 });
    }
    const existingQty = lineItems
      .filter((l) => l.productId === product.id && l.variant === variant.label)
      .reduce((sum, l) => sum + l.quantity, 0);
    if (existingQty + quantity > product.stock) {
      return NextResponse.json(
        {
          error:
            product.stock > 0
              ? `Only ${product.stock} of ${product.name} (${variant.label}) remain.`
              : `${product.name} (${variant.label}) is sold out.`,
        },
        { status: 400 },
      );
    }
    if (existingQty + quantity > 10) {
      return NextResponse.json(
        { error: "You can order up to 10 units of each item." },
        { status: 400 },
      );
    }
    lineItems.push({
      productId: product.id,
      name: product.name,
      variant: variant.label,
      price: variant.price,
      quantity,
      image: product.image,
    });
  }

  const subtotal = lineItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

  let discountCode = "";
  let discountAmount = 0;
  const requestedCode = typeof body.discountCode === "string" ? body.discountCode.trim().toUpperCase() : "";
  if (requestedCode) {
    const coupon = getCoupon(requestedCode);
    if (!coupon || !coupon.active) {
      return NextResponse.json({ error: "That discount code is not valid." }, { status: 400 });
    }
    if (subtotal < coupon.minSpend) {
      return NextResponse.json(
        { error: "Your order does not meet the minimum spend for that code." },
        { status: 400 },
      );
    }
    discountCode = coupon.code;
    discountAmount = Math.round((subtotal * coupon.percent) / 100);
  }

  const shippingAmount =
    shippingMethod === "express"
      ? SHIPPING.express
      : subtotal - discountAmount >= SHIPPING.freeThreshold
        ? 0
        : SHIPPING.standard;
  const total = Math.max(0, subtotal - discountAmount + shippingAmount);

  const orderNumber = generateOrderNumber();
  const accessToken = crypto.randomBytes(20).toString("hex");
  const provider = stripeEnabled() ? "stripe" : "test";
  const now = new Date().toISOString();

  const createOrder = db.transaction(() => {
    const info = db
      .prepare(
        `INSERT INTO orders (
          order_number, customer_name, email, phone, address1, address2, city, postcode,
          country, notes, subtotal, discount_code, discount_amount, shipping_method,
          shipping_amount, total, status, payment_status, payment_provider, payment_ref,
          access_token, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', 'unpaid', ?, '', ?, ?, ?)`,
      )
      .run(
        orderNumber,
        customer.name,
        customer.email,
        customer.phone,
        customer.address1,
        customer.address2,
        customer.city,
        customer.postcode,
        customer.country,
        customer.notes,
        subtotal,
        discountCode,
        discountAmount,
        shippingMethod,
        shippingAmount,
        total,
        provider,
        accessToken,
        now,
        now,
      );
    const orderId = Number(info.lastInsertRowid);
    const insertItem = db.prepare(
      `INSERT INTO order_items (order_id, product_id, name, variant, price, quantity, image)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    );
    for (const item of lineItems) {
      insertItem.run(
        orderId,
        item.productId,
        item.name,
        item.variant,
        item.price,
        item.quantity,
        item.image,
      );
    }
    return orderId;
  });
  createOrder();

  if (provider === "stripe") {
    const origin = req.headers.get("origin") || "http://localhost:3000";
    try {
      const session = await createStripeCheckoutSession({
        orderNumber,
        items: lineItems,
        shippingMethod,
        shippingAmount,
        discountAmount,
        customerEmail: customer.email,
        successUrl: `${origin}/checkout/success?order=${encodeURIComponent(orderNumber)}&token=${accessToken}&session_id={CHECKOUT_SESSION_ID}`,
        cancelUrl: `${origin}/checkout?cancelled=1`,
      });
      db.prepare("UPDATE orders SET payment_ref = ?, updated_at = ? WHERE order_number = ?").run(
        session.id,
        new Date().toISOString(),
        orderNumber,
      );
      return NextResponse.json({
        ok: true,
        orderNumber,
        provider,
        redirectUrl: session.url,
      });
    } catch (error) {
      db.prepare(
        "UPDATE orders SET status = 'cancelled', payment_status = 'failed', updated_at = ? WHERE order_number = ?",
      ).run(new Date().toISOString(), orderNumber);
      console.error("Stripe checkout error:", error);
      return NextResponse.json(
        { error: "The payment provider could not start checkout. Please try again." },
        { status: 502 },
      );
    }
  }

  return NextResponse.json({
    ok: true,
    orderNumber,
    provider,
    redirectUrl: `/checkout/pay/${orderNumber}?token=${accessToken}`,
  });
}
