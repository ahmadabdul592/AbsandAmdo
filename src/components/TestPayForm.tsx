"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { formatMoney } from "@/lib/utils";
import { ArrowLeftIcon, LockIcon, ShieldIcon } from "./icons";

export default function TestPayForm({
  orderNumber,
  token,
  total,
  customerName,
  customerEmail,
  itemCount,
}: {
  orderNumber: string;
  token: string;
  total: number;
  customerName: string;
  customerEmail: string;
  itemCount: number;
}) {
  const [holder, setHolder] = useState(customerName);
  const [cardNumber, setCardNumber] = useState("4242 4242 4242 4242");
  const [expiry, setExpiry] = useState("12/34");
  const [cvc, setCvc] = useState("123");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onCardChange = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 16);
    setCardNumber(digits.replace(/(.{4})/g, "$1 ").trim());
  };

  const onExpiryChange = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 4);
    setExpiry(digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError("");
    const digits = cardNumber.replace(/\D/g, "");
    if (holder.trim().length < 2) {
      setError("Enter the name on the card.");
      return;
    }
    if (digits.length !== 16) {
      setError("Enter the 16-digit demo card number.");
      return;
    }
    const match = /^(\d{2})\/(\d{2})$/.exec(expiry);
    if (!match) {
      setError("Enter the expiry date as MM/YY.");
      return;
    }
    const month = Number(match[1]);
    const year = 2000 + Number(match[2]);
    const now = new Date();
    const expired =
      year < now.getFullYear() ||
      (year === now.getFullYear() && month < now.getMonth() + 1);
    if (month < 1 || month > 12 || expired) {
      setError("Enter a valid future expiry date (the demo date 12/34 works).");
      return;
    }
    if (!/^\d{3}$/.test(cvc)) {
      setError("Enter the 3-digit security code.");
      return;
    }
    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 900));
      const res = await fetch("/api/checkout/confirm-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber, token }),
      });
      const data = (await res.json()) as { redirectUrl?: string; error?: string };
      if (!res.ok || !data.redirectUrl) {
        setError(data.error || "Payment could not be completed. Please try again.");
        setLoading(false);
        return;
      }
      window.location.assign(data.redirectUrl);
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="pay-layout">
      <div className="pay-card">
        <div className="pay-card-top">
          <span className="pay-brand">
            AMDO <em>Pay</em>
          </span>
          <span className="test-pill">TEST MODE</span>
        </div>
        <p className="pay-merchant">Paying {customerName}</p>
        <div className="pay-amount">
          {formatMoney(total)} <span>GBP</span>
        </div>
        <p className="pay-order">
          Order {orderNumber} · {itemCount} {itemCount === 1 ? "item" : "items"}
        </p>

        <form className="pay-form" onSubmit={submit} noValidate>
          <div className="field">
            <label htmlFor="pay-holder">Name on card</label>
            <input
              id="pay-holder"
              type="text"
              value={holder}
              onChange={(e) => setHolder(e.target.value)}
              autoComplete="off"
            />
          </div>
          <div className="field">
            <label htmlFor="pay-card">Card number</label>
            <input
              id="pay-card"
              type="text"
              inputMode="numeric"
              value={cardNumber}
              onChange={(e) => onCardChange(e.target.value)}
              autoComplete="off"
              placeholder="4242 4242 4242 4242"
            />
          </div>
          <div className="field-grid">
            <div className="field">
              <label htmlFor="pay-expiry">Expiry date</label>
              <input
                id="pay-expiry"
                type="text"
                inputMode="numeric"
                value={expiry}
                onChange={(e) => onExpiryChange(e.target.value)}
                autoComplete="off"
                placeholder="MM/YY"
              />
            </div>
            <div className="field">
              <label htmlFor="pay-cvc">Security code</label>
              <input
                id="pay-cvc"
                type="password"
                inputMode="numeric"
                value={cvc}
                onChange={(e) => setCvc(e.target.value.replace(/\D/g, "").slice(0, 3))}
                autoComplete="off"
                placeholder="123"
              />
            </div>
          </div>

          {error && (
            <div className="notice notice--error" role="alert">
              {error}
            </div>
          )}

          <button type="submit" className="btn btn--gold btn--block btn--lg" disabled={loading}>
            {loading ? (
              <>
                <span className="spinner spinner--sm" /> Processing test payment…
              </>
            ) : (
              <>
                <LockIcon size={16} /> Pay {formatMoney(total)}
              </>
            )}
          </button>
        </form>

        <p className="pay-test-note">
          <ShieldIcon size={16} />
          <span>
            This is a demonstration gateway. No real money moves and card
            details are not sent to any bank. Never enter a real card here.
          </span>
        </p>
      </div>

      <aside className="pay-summary">
        <div className="summary-card">
          <h2>Order summary</h2>
          <dl className="summary-rows">
            <div>
              <dt>Order number</dt>
              <dd>{orderNumber}</dd>
            </div>
            <div>
              <dt>Items</dt>
              <dd>{itemCount}</dd>
            </div>
            <div>
              <dt>Customer</dt>
              <dd>{customerEmail}</dd>
            </div>
            <div className="summary-total">
              <dt>Amount due</dt>
              <dd>{formatMoney(total)}</dd>
            </div>
          </dl>
          <div className="pay-demo-card">
            <span>Demo card details</span>
            <strong>4242 4242 4242 4242</strong>
            <div>
              <span>Expiry 12/34</span>
              <span>CVC 123</span>
            </div>
          </div>
          <Link href="/checkout" className="checkout-back">
            <ArrowLeftIcon size={15} /> Back to checkout
          </Link>
        </div>
      </aside>
    </div>
  );
}
