"use client";

import Link from "next/link";
import { SHIPPING } from "@/lib/config";
import { formatMoney } from "@/lib/utils";
import {
  ArrowRightIcon,
  LockIcon,
  MinusIcon,
  PlusIcon,
  ShieldIcon,
  TrashIcon,
  TruckIcon,
} from "./icons";
import { useStore } from "./StoreProvider";

export default function CartView() {
  const { cart, cartSubtotal, cartCount, updateQuantity, removeItem, hydrated } = useStore();
  const shippingEstimate = cartSubtotal >= SHIPPING.freeThreshold ? 0 : SHIPPING.standard;
  const estimateTotal = cartSubtotal + shippingEstimate;
  const remaining = Math.max(0, SHIPPING.freeThreshold - cartSubtotal);
  const progress = Math.min(100, (cartSubtotal / SHIPPING.freeThreshold) * 100);

  return (
    <>
      <section className="page-hero page-hero--compact">
        <div className="container">
          <nav className="breadcrumb breadcrumb--light" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <span>Shopping bag</span>
          </nav>
          <span className="eyebrow eyebrow--light">Your selection</span>
          <h1>Shopping Bag</h1>
        </div>
      </section>

      <section className="section cart-page">
        <div className="container">
          {!hydrated ? (
            <div className="center-loader">
              <span className="spinner" />
            </div>
          ) : cart.length === 0 ? (
            <div className="shop-empty">
              <span className="cart-empty-mark">A</span>
              <h2>Your bag is waiting</h2>
              <p>
                Add a signature fragrance or a hand-finished jallabiya to begin
                your order.
              </p>
              <Link href="/shop" className="btn btn--gold">
                Explore the collection <ArrowRightIcon size={16} />
              </Link>
            </div>
          ) : (
            <div className="cart-layout">
              <div className="cart-list">
                <div className="cart-list-head">
                  <span>
                    {cartCount} {cartCount === 1 ? "item" : "items"}
                  </span>
                  <span>Total</span>
                </div>
                {cart.map((item) => (
                  <div className="cart-row" key={item.key}>
                    <Link href={`/product/${item.slug}`} className="cart-row-img">
                      <img src={item.image} alt={item.name} />
                    </Link>
                    <div className="cart-row-info">
                      <span className="product-card-cat">ABS &amp; AMDO London</span>
                      <Link href={`/product/${item.slug}`} className="cart-row-name">
                        {item.name}
                      </Link>
                      <p className="cart-row-meta">
                        Option: <strong>{item.variant}</strong>
                      </p>
                      <p className="cart-row-meta">{formatMoney(item.price)} each</p>
                      <div className="cart-row-controls">
                        <div className="qty qty--sm">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.key, item.quantity - 1)}
                            aria-label="Decrease quantity"
                          >
                            <MinusIcon size={14} />
                          </button>
                          <span>{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.key, item.quantity + 1)}
                            disabled={item.quantity >= Math.min(10, item.stock)}
                            aria-label="Increase quantity"
                          >
                            <PlusIcon size={14} />
                          </button>
                        </div>
                        <button
                          type="button"
                          className="cart-row-remove"
                          onClick={() => removeItem(item.key)}
                        >
                          <TrashIcon size={15} /> Remove
                        </button>
                      </div>
                    </div>
                    <div className="cart-row-total">{formatMoney(item.price * item.quantity)}</div>
                  </div>
                ))}

                <div className="cart-list-foot">
                  <Link href="/shop" className="link-arrow link-arrow--dark">
                    Continue shopping
                  </Link>
                </div>
              </div>

              <aside className="summary-card">
                <h2>Order summary</h2>
                <div className="ship-progress">
                  <div className="ship-progress-text">
                    <TruckIcon size={17} />
                    {remaining > 0 ? (
                      <span>
                        Add <strong>{formatMoney(remaining)}</strong> for free UK delivery
                      </span>
                    ) : (
                      <span>
                        <strong>You qualify for free standard UK delivery</strong>
                      </span>
                    )}
                  </div>
                  <div className="cart-ship-bar">
                    <span style={{ width: `${progress}%` }} />
                  </div>
                </div>
                <dl className="summary-rows">
                  <div>
                    <dt>Subtotal</dt>
                    <dd>{formatMoney(cartSubtotal)}</dd>
                  </div>
                  <div>
                    <dt>Standard UK delivery (estimate)</dt>
                    <dd>{shippingEstimate === 0 ? "Complimentary" : formatMoney(shippingEstimate)}</dd>
                  </div>
                  <div className="summary-total">
                    <dt>Estimated total</dt>
                    <dd>{formatMoney(estimateTotal)}</dd>
                  </div>
                </dl>
                <p className="summary-note">
                  Discount codes and express delivery can be chosen at checkout.
                </p>
                <Link href="/checkout" className="btn btn--gold btn--block btn--lg">
                  <LockIcon size={16} /> Secure checkout
                </Link>
                <div className="summary-secure">
                  <ShieldIcon size={16} />
                  <span>Encrypted, secure payment via Stripe</span>
                </div>
                <div className="pay-chips pay-chips--light">
                  <span>VISA</span>
                  <span>Mastercard</span>
                  <span>AMEX</span>
                  <span>Stripe</span>
                </div>
              </aside>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
