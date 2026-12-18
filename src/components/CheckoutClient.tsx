"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { formatMoney } from "@/lib/utils";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ChatIcon,
  CheckIcon,
  CreditCardIcon,
  LockIcon,
  ShieldIcon,
  TruckIcon,
} from "./icons";
import { useStore } from "./StoreProvider";

interface FormState {
  name: string;
  email: string;
  phone: string;
  address1: string;
  address2: string;
  city: string;
  postcode: string;
  country: string;
  notes: string;
}

const INITIAL_FORM: FormState = {
  name: "",
  email: "",
  phone: "",
  address1: "",
  address2: "",
  city: "",
  postcode: "",
  country: "United Kingdom",
  notes: "",
};

export default function CheckoutClient({
  stripe,
  cancelled,
  countries,
  shipping,
  account,
}: {
  stripe: boolean;
  cancelled: boolean;
  countries: string[];
  shipping: { standard: number; express: number; freeThreshold: number };
  account: { name: string; email: string };
}) {
  const { cart, cartSubtotal, cartCount, hydrated } = useStore();
  const [form, setForm] = useState<FormState>({
    ...INITIAL_FORM,
    name: account.name,
    email: account.email,
  });
  const [shippingMethod, setShippingMethod] = useState<"standard" | "express">("standard");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [codeInput, setCodeInput] = useState("");
  const [applied, setApplied] = useState<{ code: string; percent: number } | null>(null);
  const [couponMsg, setCouponMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);

  const discount = applied ? Math.round((cartSubtotal * applied.percent) / 100) : 0;
  const afterDiscount = Math.max(0, cartSubtotal - discount);
  const standardCost = afterDiscount >= shipping.freeThreshold ? 0 : shipping.standard;
  const shippingAmount = shippingMethod === "express" ? shipping.express : standardCost;
  const total = afterDiscount + shippingAmount;

  const set = (field: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const applyCoupon = async () => {
    const code = codeInput.trim().toUpperCase();
    if (!code) {
      setCouponMsg({ type: "err", text: "Enter a discount code first." });
      return;
    }
    setCouponLoading(true);
    setCouponMsg(null);
    try {
      const res = await fetch(
        `/api/coupon?code=${encodeURIComponent(code)}&subtotal=${cartSubtotal}`,
      );
      const data = (await res.json()) as {
        valid?: boolean;
        code?: string;
        percent?: number;
        message?: string;
      };
      if (!res.ok || !data.valid) {
        setApplied(null);
        setCouponMsg({ type: "err", text: data.message || "That code is not valid." });
      } else {
        setApplied({ code: data.code || code, percent: data.percent || 0 });
        setCouponMsg({ type: "ok", text: data.message || "Discount applied." });
        setCodeInput("");
      }
    } catch {
      setCouponMsg({ type: "err", text: "Could not check that code. Try again." });
    } finally {
      setCouponLoading(false);
    }
  };

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (form.name.trim().length < 2) next.name = "Enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      next.email = "Enter a valid email address.";
    if (form.address1.trim().length < 3) next.address1 = "Enter your street address.";
    if (form.city.trim().length < 2) next.city = "Enter your town or city.";
    if (form.postcode.trim().length < 5) next.postcode = "Enter a valid postcode.";
    setErrors(next);
    if (Object.keys(next).length > 0) {
      setServerError("Please check the highlighted fields below.");
      setTimeout(() => {
        document
          .querySelector(".field.has-error")
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 50);
      return false;
    }
    return true;
  };

  const placeOrder = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setServerError("");
    if (!validate()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: form,
          items: cart.map((i) => ({
            productId: i.productId,
            variant: i.variant,
            quantity: i.quantity,
          })),
          shippingMethod,
          discountCode: applied?.code || "",
        }),
      });
      const data = (await res.json()) as { redirectUrl?: string; error?: string };
      if (!res.ok || !data.redirectUrl) {
        setServerError(data.error || "Could not start checkout. Please try again.");
        setSubmitting(false);
        return;
      }
      window.location.assign(data.redirectUrl);
    } catch {
      setServerError("Network error. Check your connection and try again.");
      setSubmitting(false);
    }
  };

  const hero = (
    <section className="page-hero page-hero--compact">
      <div className="container">
        <nav className="breadcrumb breadcrumb--light" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span>/</span>
          <Link href="/cart">Bag</Link>
          <span>/</span>
          <span>Checkout</span>
        </nav>
        <span className="eyebrow eyebrow--light">Secure checkout</span>
        <h1>Almost yours</h1>
      </div>
    </section>
  );

  if (!hydrated) {
    return (
      <>
        {hero}
        <div className="center-loader">
          <span className="spinner" />
        </div>
      </>
    );
  }

  if (cart.length === 0) {
    return (
      <>
        {hero}
        <section className="section">
          <div className="container">
            <div className="shop-empty">
              <span className="cart-empty-mark">A</span>
              <h2>Your bag is empty</h2>
              <p>Add a piece to your bag before heading to checkout.</p>
              <Link href="/shop" className="btn btn--gold">
                Explore the collection <ArrowRightIcon size={16} />
              </Link>
            </div>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      {hero}
      <section className="section checkout-section">
        <div className="container">
          {cancelled && (
            <div className="notice notice--warn" role="status">
              Payment was cancelled. Your bag is saved, so you can try again
              whenever you are ready.
            </div>
          )}
          {serverError && (
            <div className="notice notice--error" role="alert">
              {serverError}
            </div>
          )}

          <form className="checkout-layout" onSubmit={placeOrder} noValidate>
            <div className="checkout-main">
              <section className="checkout-card">
                <div className="checkout-card-head">
                  <span className="step-num">1</span>
                  <div>
                    <h2>Contact details</h2>
                    <p>We use these only to confirm and deliver your order.</p>
                  </div>
                </div>
                <div className="field-grid">
                  <div className={`field span-2 ${errors.name ? "has-error" : ""}`}>
                    <label htmlFor="co-name">Full name</label>
                    <input
                      id="co-name"
                      type="text"
                      autoComplete="name"
                      value={form.name}
                      onChange={(e) => set("name", e.target.value)}
                      placeholder="Aisha Rahman"
                    />
                    {errors.name && <span className="field-error">{errors.name}</span>}
                  </div>
                  <div className={`field ${errors.email ? "has-error" : ""}`}>
                    <label htmlFor="co-email">Email address</label>
                    <input
                      id="co-email"
                      type="email"
                      autoComplete="email"
                      value={form.email}
                      readOnly
                      placeholder="you@example.com"
                    />
                    {errors.email && <span className="field-error">{errors.email}</span>}
                  </div>
                  <div className="field">
                    <label htmlFor="co-phone">
                      Phone number <span className="optional">(optional)</span>
                    </label>
                    <input
                      id="co-phone"
                      type="tel"
                      autoComplete="tel"
                      value={form.phone}
                      onChange={(e) => set("phone", e.target.value)}
                      placeholder="+44 7700 900000"
                    />
                  </div>
                </div>
              </section>

              <section className="checkout-card">
                <div className="checkout-card-head">
                  <span className="step-num">2</span>
                  <div>
                    <h2>Delivery address</h2>
                    <p>We currently deliver within the United Kingdom.</p>
                  </div>
                </div>
                <div className="field-grid">
                  <div className={`field span-2 ${errors.address1 ? "has-error" : ""}`}>
                    <label htmlFor="co-address1">Street address</label>
                    <input
                      id="co-address1"
                      type="text"
                      autoComplete="address-line1"
                      value={form.address1}
                      onChange={(e) => set("address1", e.target.value)}
                      placeholder="18 Eaton Place"
                    />
                    {errors.address1 && <span className="field-error">{errors.address1}</span>}
                  </div>
                  <div className="field span-2">
                    <label htmlFor="co-address2">
                      Apartment, suite, etc. <span className="optional">(optional)</span>
                    </label>
                    <input
                      id="co-address2"
                      type="text"
                      autoComplete="address-line2"
                      value={form.address2}
                      onChange={(e) => set("address2", e.target.value)}
                      placeholder="Flat 4"
                    />
                  </div>
                  <div className={`field ${errors.city ? "has-error" : ""}`}>
                    <label htmlFor="co-city">Town or city</label>
                    <input
                      id="co-city"
                      type="text"
                      autoComplete="address-level2"
                      value={form.city}
                      onChange={(e) => set("city", e.target.value)}
                      placeholder="London"
                    />
                    {errors.city && <span className="field-error">{errors.city}</span>}
                  </div>
                  <div className={`field ${errors.postcode ? "has-error" : ""}`}>
                    <label htmlFor="co-postcode">Postcode</label>
                    <input
                      id="co-postcode"
                      type="text"
                      autoComplete="postal-code"
                      value={form.postcode}
                      onChange={(e) => set("postcode", e.target.value.toUpperCase())}
                      placeholder="SW1X 8AL"
                    />
                    {errors.postcode && <span className="field-error">{errors.postcode}</span>}
                  </div>
                  <div className="field span-2">
                    <label htmlFor="co-country">Country</label>
                    <select
                      id="co-country"
                      value={form.country}
                      onChange={(e) => set("country", e.target.value)}
                    >
                      {countries.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field span-2">
                    <label htmlFor="co-notes">
                      Order notes <span className="optional">(optional)</span>
                    </label>
                    <textarea
                      id="co-notes"
                      rows={3}
                      value={form.notes}
                      onChange={(e) => set("notes", e.target.value)}
                      placeholder="Gift message, delivery instructions or anything we should know…"
                    />
                  </div>
                </div>
              </section>

              <section className="checkout-card">
                <div className="checkout-card-head">
                  <span className="step-num">3</span>
                  <div>
                    <h2>Delivery method</h2>
                    <p>All orders are hand-wrapped in our signature packaging.</p>
                  </div>
                </div>
                <div className="radio-stack">
                  <label className={`radio-card ${shippingMethod === "standard" ? "is-active" : ""}`}>
                    <input
                      type="radio"
                      name="shipping"
                      checked={shippingMethod === "standard"}
                      onChange={() => setShippingMethod("standard")}
                    />
                    <span className="radio-dot" />
                    <span className="radio-icon">
                      <TruckIcon size={20} />
                    </span>
                    <span className="radio-text">
                      <strong>Standard UK delivery</strong>
                      <small>2–4 working days · Tracked</small>
                    </span>
                    <span className="radio-price">
                      {standardCost === 0 ? "Free" : formatMoney(standardCost)}
                    </span>
                  </label>
                  <label className={`radio-card ${shippingMethod === "express" ? "is-active" : ""}`}>
                    <input
                      type="radio"
                      name="shipping"
                      checked={shippingMethod === "express"}
                      onChange={() => setShippingMethod("express")}
                    />
                    <span className="radio-dot" />
                    <span className="radio-icon">
                      <ArrowRightIcon size={20} />
                    </span>
                    <span className="radio-text">
                      <strong>Express UK delivery</strong>
                      <small>Next working day · Order before 2pm</small>
                    </span>
                    <span className="radio-price">{formatMoney(shipping.express)}</span>
                  </label>
                </div>
              </section>

              <section className="checkout-card">
                <div className="checkout-card-head">
                  <span className="step-num">4</span>
                  <div>
                    <h2>Payment</h2>
                    <p>All transactions are encrypted and secure.</p>
                  </div>
                </div>
                {stripe ? (
                  <div className="payment-box">
                    <span className="payment-box-icon">
                      <CreditCardIcon size={22} />
                    </span>
                    <div>
                      <strong>Card payment via Stripe</strong>
                      <p>
                        After you place your order, you will go to Stripe&apos;s
                        secure checkout to pay with Visa, Mastercard or American
                        Express. All prices are in GBP.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="payment-box">
                    <span className="payment-box-icon">
                      <CreditCardIcon size={22} />
                    </span>
                    <div>
                      <strong>
                        Card payment — test gateway{" "}
                        <span className="test-pill">TEST MODE</span>
                      </strong>
                      <p>
                        Stripe keys are not configured, so checkout uses our
                        built-in test gateway. No real card is charged. On the
                        next page you will see demo card details to complete the
                        order.
                      </p>
                    </div>
                  </div>
                )}
                <p className="checkout-secure-note">
                  <LockIcon size={15} /> Payments are encrypted end to end. We
                  never see or store your card details.
                </p>
              </section>
            </div>

            <aside className="checkout-aside">
              <div className="summary-card summary-card--checkout">
                <div className="summary-head">
                  <h2>Order summary</h2>
                  <Link href="/cart" className="summary-edit">
                    Edit bag
                  </Link>
                </div>
                <div className="summary-items">
                  {cart.map((item) => (
                    <div className="summary-item" key={item.key}>
                      <span className="summary-item-img">
                        <img src={item.image} alt={item.name} />
                        <i>{item.quantity}</i>
                      </span>
                      <div className="summary-item-info">
                        <strong>{item.name}</strong>
                        <span>{item.variant}</span>
                      </div>
                      <span className="summary-item-price">
                        {formatMoney(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="coupon-box">
                  {applied ? (
                    <div className="coupon-applied">
                      <span>
                        <CheckIcon size={15} /> <strong>{applied.code}</strong> applied ({applied.percent}% off)
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setApplied(null);
                          setCouponMsg(null);
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <div className="coupon-row">
                      <input
                        type="text"
                        value={codeInput}
                        onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                        placeholder="Discount code"
                        aria-label="Discount code"
                      />
                      <button
                        type="button"
                        onClick={applyCoupon}
                        disabled={couponLoading}
                      >
                        {couponLoading ? <span className="spinner spinner--sm" /> : "Apply"}
                      </button>
                    </div>
                  )}
                  {couponMsg && (
                    <p className={`coupon-msg coupon-msg--${couponMsg.type}`} role="status">
                      {couponMsg.text}
                    </p>
                  )}
                  {!applied && !couponMsg && (
                    <p className="coupon-hint">Try WELCOME10 for 10% off your first order.</p>
                  )}
                </div>

                <dl className="summary-rows">
                  <div>
                    <dt>Subtotal ({cartCount} {cartCount === 1 ? "item" : "items"})</dt>
                    <dd>{formatMoney(cartSubtotal)}</dd>
                  </div>
                  {discount > 0 && (
                    <div className="summary-discount">
                      <dt>Discount ({applied?.code})</dt>
                      <dd>−{formatMoney(discount)}</dd>
                    </div>
                  )}
                  <div>
                    <dt>
                      {shippingMethod === "express" ? "Express UK delivery" : "Standard UK delivery"}
                    </dt>
                    <dd>{shippingAmount === 0 ? "Complimentary" : formatMoney(shippingAmount)}</dd>
                  </div>
                  <div className="summary-total">
                    <dt>Total</dt>
                    <dd>{formatMoney(total)}</dd>
                  </div>
                </dl>

                <button
                  type="submit"
                  className="btn btn--gold btn--block btn--lg checkout-submit"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <span className="spinner spinner--sm" /> Redirecting to payment…
                    </>
                  ) : (
                    <>
                      <LockIcon size={16} /> Continue to payment · {formatMoney(total)}
                    </>
                  )}
                </button>
                <p className="summary-terms">
                  By placing your order you agree to our{" "}
                  <Link href="/info/terms">Terms</Link> and{" "}
                  <Link href="/info/returns">Returns policy</Link>.
                </p>
                <div className="summary-secure">
                  <ShieldIcon size={16} />
                  <span>Secure encrypted checkout</span>
                </div>
                <button
                  type="button"
                  className="summary-help"
                  onClick={() => window.dispatchEvent(new Event("amdo:open-chat"))}
                >
                  <ChatIcon size={16} /> Questions? Chat with our concierge
                </button>
              </div>
              <Link href="/cart" className="checkout-back">
                <ArrowLeftIcon size={15} /> Back to bag
              </Link>
            </aside>
          </form>
        </div>
      </section>
    </>
  );
}
