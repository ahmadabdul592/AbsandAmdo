"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { SHIPPING } from "@/lib/config";
import { formatMoney } from "@/lib/utils";
import {
  ArrowRightIcon,
  CloseIcon,
  LockIcon,
  MinusIcon,
  PlusIcon,
  TrashIcon,
  TruckIcon,
} from "./icons";
import { useStore } from "./StoreProvider";

export default function CartDrawer() {
  const pathname = usePathname();
  const {
    cart,
    cartOpen,
    setCartOpen,
    cartCount,
    cartSubtotal,
    updateQuantity,
    removeItem,
    hydrated,
  } = useStore();

  useEffect(() => {
    setCartOpen(false);
  }, [pathname, setCartOpen]);

  useEffect(() => {
    if (!cartOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCartOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [cartOpen, setCartOpen]);

  if (!cartOpen) return null;

  const remaining = Math.max(0, SHIPPING.freeThreshold - cartSubtotal);
  const progress = Math.min(100, (cartSubtotal / SHIPPING.freeThreshold) * 100);

  return (
    <div className="cart-layer">
      <button
        className="drawer-backdrop"
        aria-label="Close shopping bag"
        onClick={() => setCartOpen(false)}
      />
      <aside className="cart-drawer" role="dialog" aria-modal="true" aria-label="Shopping bag">
        <div className="cart-head">
          <div>
            <span className="eyebrow">Your selection</span>
            <h2>
              Shopping bag <span>({hydrated ? cartCount : 0})</span>
            </h2>
          </div>
          <button
            className="icon-btn"
            onClick={() => setCartOpen(false)}
            aria-label="Close shopping bag"
          >
            <CloseIcon size={22} />
          </button>
        </div>

        {!hydrated ? (
          <div className="cart-empty">
            <span className="spinner" />
          </div>
        ) : cart.length === 0 ? (
          <div className="cart-empty">
            <span className="cart-empty-mark">A</span>
            <h3>Your bag is waiting</h3>
            <p>
              Add a signature fragrance or a hand-finished jallabiya to begin.
            </p>
            <Link
              href="/shop"
              className="btn btn--gold"
              onClick={() => setCartOpen(false)}
            >
              Explore the collection <ArrowRightIcon size={16} />
            </Link>
          </div>
        ) : (
          <>
            <div className="cart-ship">
              <div className="cart-ship-text">
                <TruckIcon size={17} />
                {remaining > 0 ? (
                  <span>
                    Add <strong>{formatMoney(remaining)}</strong> for complimentary UK delivery
                  </span>
                ) : (
                  <span>
                    <strong>Complimentary UK delivery unlocked</strong>
                  </span>
                )}
              </div>
              <div className="cart-ship-bar">
                <span style={{ width: `${progress}%` }} />
              </div>
            </div>

            <div className="cart-items">
              {cart.map((item) => (
                <div className="cart-item" key={item.key}>
                  <Link
                    href={`/product/${item.slug}`}
                    className="cart-item-img"
                    onClick={() => setCartOpen(false)}
                  >
                    <img src={item.image} alt={item.name} />
                  </Link>
                  <div className="cart-item-body">
                    <div className="cart-item-top">
                      <div>
                        <Link
                          href={`/product/${item.slug}`}
                          className="cart-item-name"
                          onClick={() => setCartOpen(false)}
                        >
                          {item.name}
                        </Link>
                        <p className="cart-item-variant">{item.variant}</p>
                      </div>
                      <button
                        className="cart-remove"
                        onClick={() => removeItem(item.key)}
                        aria-label={`Remove ${item.name}`}
                      >
                        <TrashIcon size={16} />
                      </button>
                    </div>
                    <div className="cart-item-bottom">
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
                      <span className="cart-item-price">
                        {formatMoney(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="cart-foot">
              <div className="cart-subtotal">
                <span>Subtotal</span>
                <strong>{formatMoney(cartSubtotal)}</strong>
              </div>
              <p className="cart-note">
                Discount codes and delivery are calculated at checkout.
              </p>
              <Link
                href="/checkout"
                className="btn btn--gold btn--block btn--lg"
                onClick={() => setCartOpen(false)}
              >
                <LockIcon size={16} /> Secure checkout
              </Link>
              <div className="cart-foot-links">
                <Link href="/cart" onClick={() => setCartOpen(false)}>
                  View full bag
                </Link>
                <button type="button" onClick={() => setCartOpen(false)}>
                  Continue shopping
                </button>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
