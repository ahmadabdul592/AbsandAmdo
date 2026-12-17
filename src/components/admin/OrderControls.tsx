"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ORDER_STATUSES, orderStatusLabel } from "@/lib/utils";

const PAYMENT_OPTIONS = ["unpaid", "paid", "refunded", "failed"] as const;

export default function OrderControls({
  orderId,
  status: initialStatus,
  paymentStatus: initialPaymentStatus,
  paymentProvider,
}: {
  orderId: number;
  status: string;
  paymentStatus: string;
  paymentProvider: string;
}) {
  const router = useRouter();
  const [status, setStatus] = useState(initialStatus);
  const [paymentStatus, setPaymentStatus] = useState(initialPaymentStatus);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const dirty = status !== initialStatus || paymentStatus !== initialPaymentStatus;

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!dirty || saving) return;
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, paymentStatus }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setMessage({ type: "err", text: data.error || "Could not save changes." });
      } else {
        setMessage({ type: "ok", text: "Order updated." });
        router.refresh();
      }
    } catch {
      setMessage({ type: "err", text: "Network error. Please try again." });
    } finally {
      setSaving(false);
    }
  };

  const payingNow = paymentStatus === "paid" && initialPaymentStatus !== "paid";

  return (
    <form className="admin-card form-card order-controls" onSubmit={save}>
      <h3>Update order</h3>
      <div className="field">
        <label htmlFor="order-status">Fulfilment status</label>
        <select id="order-status" value={status} onChange={(e) => setStatus(e.target.value)}>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {orderStatusLabel(s)}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="order-payment">Payment status</label>
        <select
          id="order-payment"
          value={paymentStatus}
          onChange={(e) => setPaymentStatus(e.target.value)}
        >
          {PAYMENT_OPTIONS.map((p) => (
            <option key={p} value={p}>
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </option>
          ))}
        </select>
      </div>
      {payingNow && (
        <p className="field-help">
          Marking this order as paid will reduce stock for each item. Provider:{" "}
          {paymentProvider === "stripe" ? "Stripe" : "Test gateway"}.
        </p>
      )}
      {message && (
        <p className={message.type === "ok" ? "form-ok" : "form-error"} role="status">
          {message.text}
        </p>
      )}
      <button type="submit" className="btn-admin btn-admin--gold btn-admin--block" disabled={!dirty || saving}>
        {saving ? "Saving…" : "Save changes"}
      </button>
    </form>
  );
}
