"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { formatDate, formatMoney, orderStatusLabel } from "@/lib/utils";
import {
  BoxIcon,
  ChatIcon,
  CheckIcon,
  PackageIcon,
  SearchIcon,
  TruckIcon,
} from "./icons";

interface TrackedItem {
  id: number;
  name: string;
  variant: string;
  quantity: number;
  price: number;
  image: string;
}

interface TrackedOrder {
  orderNumber: string;
  customerName: string;
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled";
  paymentStatus: string;
  paymentProvider: string;
  createdAt: string;
  subtotal: number;
  discountAmount: number;
  shippingAmount: number;
  shippingMethod: string;
  total: number;
  address1: string;
  address2: string;
  city: string;
  postcode: string;
  country: string;
  items: TrackedItem[];
}

const STEPS = [
  { label: "Order placed", note: "We received your order", icon: CheckIcon },
  { label: "Preparing", note: "Checked and wrapped by hand", icon: BoxIcon },
  { label: "On its way", note: "Handed to our UK courier", icon: TruckIcon },
  { label: "Delivered", note: "Left with you", icon: PackageIcon },
];

const STEP_INDEX: Record<string, number> = {
  pending: 0,
  processing: 1,
  shipped: 2,
  delivered: 3,
};

export default function TrackForm({
  initialOrder = "",
  initialEmail = "",
}: {
  initialOrder?: string;
  initialEmail?: string;
}) {
  const [orderNumber, setOrderNumber] = useState(initialOrder);
  const [email, setEmail] = useState(initialEmail);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError("");
    setOrder(null);
    if (!orderNumber.trim() || !email.trim()) {
      setError("Enter your order number and email address.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(
        `/api/orders/${encodeURIComponent(orderNumber.trim().toUpperCase())}?email=${encodeURIComponent(email.trim())}`,
      );
      const data = (await res.json()) as { order?: TrackedOrder; error?: string };
      if (!res.ok || !data.order) {
        setError(data.error || "We could not find that order.");
        setLoading(false);
        return;
      }
      setOrder(data.order);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const currentStep = order ? STEP_INDEX[order.status] ?? 0 : 0;

  return (
    <div className="track-wrap">
      <div className="track-search-card">
        <h2>Find your order</h2>
        <p>
          Enter the order number from your confirmation screen (it starts with
          AMDO-) and the email address you used at checkout.
        </p>
        <form className="track-form" onSubmit={submit} noValidate>
          <div className="field">
            <label htmlFor="track-order">Order number</label>
            <input
              id="track-order"
              type="text"
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
              placeholder="AMDO-1002"
              autoComplete="off"
            />
          </div>
          <div className="field">
            <label htmlFor="track-email">Email address</label>
            <input
              id="track-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
            />
          </div>
          <button type="submit" className="btn btn--gold btn--lg" disabled={loading}>
            {loading ? (
              <>
                <span className="spinner spinner--sm" /> Searching…
              </>
            ) : (
              <>
                <SearchIcon size={17} /> Track order
              </>
            )}
          </button>
        </form>
        {error && (
          <div className="notice notice--error" role="alert">
            {error}
          </div>
        )}
      </div>

      {order && (
        <div className="track-result">
          <div className="track-result-head">
            <div>
              <span className="eyebrow">Order {order.orderNumber}</span>
              <h2>
                Hello, {order.customerName.split(" ")[0]}. Your order is{" "}
                <em>{orderStatusLabel(order.status).toLowerCase()}</em>.
              </h2>
              <p>Placed on {formatDate(order.createdAt)}</p>
            </div>
            <span
              className={`order-badge order-badge--${order.status}`}
            >
              {orderStatusLabel(order.status)}
            </span>
          </div>

          {order.status === "cancelled" ? (
            <div className="notice notice--warn">
              This order was cancelled. If you have any questions, please
              contact our concierge team.
            </div>
          ) : (
            <ol className="track-steps">
              {STEPS.map((step, i) => {
                const Icon = step.icon;
                const state = i < currentStep ? "done" : i === currentStep ? "current" : "todo";
                return (
                  <li key={step.label} className={`track-step track-step--${state}`}>
                    <span className="track-step-dot">
                      <Icon size={17} />
                    </span>
                    <strong>{step.label}</strong>
                    <small>{step.note}</small>
                  </li>
                );
              })}
            </ol>
          )}

          {order.paymentStatus !== "paid" && order.status !== "cancelled" && (
            <div className="notice notice--warn">
              Payment for this order is still pending. If you have just paid,
              refresh this page in a moment.
            </div>
          )}

          <div className="track-grid">
            <div className="track-block">
              <h3>Items in this order</h3>
              {order.items.map((item) => (
                <div className="success-item" key={item.id}>
                  <span className="summary-item-img">
                    <img src={item.image} alt={item.name} />
                    <i>{item.quantity}</i>
                  </span>
                  <div className="success-item-info">
                    <strong>{item.name}</strong>
                    <span>{item.variant}</span>
                  </div>
                  <span>{formatMoney(item.price * item.quantity)}</span>
                </div>
              ))}
              <dl className="summary-rows">
                <div>
                  <dt>Subtotal</dt>
                  <dd>{formatMoney(order.subtotal)}</dd>
                </div>
                {order.discountAmount > 0 && (
                  <div className="summary-discount">
                    <dt>Discount</dt>
                    <dd>−{formatMoney(order.discountAmount)}</dd>
                  </div>
                )}
                <div>
                  <dt>Delivery</dt>
                  <dd>
                    {order.shippingAmount === 0
                      ? "Complimentary"
                      : formatMoney(order.shippingAmount)}
                  </dd>
                </div>
                <div className="summary-total">
                  <dt>Total</dt>
                  <dd>{formatMoney(order.total)}</dd>
                </div>
              </dl>
            </div>
            <div className="track-block">
              <h3>Delivery details</h3>
              <p className="success-address">
                <strong>{order.customerName}</strong>
                <br />
                {order.address1}
                {order.address2 ? (
                  <>
                    <br />
                    {order.address2}
                  </>
                ) : null}
                <br />
                {order.city}, {order.postcode}
                <br />
                {order.country}
              </p>
              <p className="success-delivery">
                <TruckIcon size={18} />
                <span>
                  {order.shippingMethod === "express"
                    ? "Express UK delivery — next working day"
                    : "Standard UK delivery — 2–4 working days"}
                </span>
              </p>
              <button
                type="button"
                className="btn btn--outline-dark btn--block"
                onClick={() => window.dispatchEvent(new Event("amdo:open-chat"))}
              >
                <ChatIcon size={17} /> Ask the concierge about this order
              </button>
              <Link href="/shop" className="link-arrow link-arrow--dark track-continue">
                Continue shopping
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
