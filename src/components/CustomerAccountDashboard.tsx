"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { OrderWithItems } from "@/lib/types";
import { formatDate, formatMoney, orderStatusLabel } from "@/lib/utils";
import { ArrowRightIcon, BoxIcon, LogOutIcon } from "./icons";

export default function CustomerAccountDashboard({
  name,
  email,
  orders,
}: {
  name: string;
  email: string;
  orders: OrderWithItems[];
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const logout = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/account/logout", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
      });
      if (!res.ok) {
        throw new Error("The account could not be signed out.");
      }
      router.replace("/account");
      router.refresh();
    } catch {
      setError("Sign out failed. Please try again.");
      setLoading(false);
    }
  };

  return (
    <section className="section account-section">
      <div className="container account-dashboard">
        <div className="account-head">
          <div>
            <span className="eyebrow">My account</span>
            <h1>Hello, <em>{name.split(" ")[0]}</em></h1>
            <p>{email}</p>
          </div>
          <button
            type="button"
            className="btn btn--outline-dark"
            onClick={logout}
            disabled={loading}
          >
            <LogOutIcon size={16} /> {loading ? "Signing out…" : "Sign out"}
          </button>
        </div>
        {error && (
          <div className="notice notice--error" role="alert">
            {error}
          </div>
        )}

        <div className="account-orders">
          <div className="account-orders-head">
            <div>
              <h2>Your orders</h2>
              <p>Track and review every order placed with this account.</p>
            </div>
            <Link href="/shop" className="link-arrow link-arrow--dark">
              Continue shopping <ArrowRightIcon size={15} />
            </Link>
          </div>
          {orders.length === 0 ? (
            <div className="account-empty">
              <BoxIcon size={28} />
              <h3>No orders yet</h3>
              <p>Your orders will appear here after checkout.</p>
            </div>
          ) : (
            <div className="account-order-list">
              {orders.map((order) => (
                <article className="account-order" key={order.id}>
                  <div>
                    <span>Order {order.orderNumber}</span>
                    <strong>{orderStatusLabel(order.status)}</strong>
                    <small>{formatDate(order.createdAt)}</small>
                  </div>
                  <div>
                    <span>{order.items.length} {order.items.length === 1 ? "item" : "items"}</span>
                    <strong>{formatMoney(order.total)}</strong>
                  </div>
                  <Link
                    href={`/track?order=${encodeURIComponent(order.orderNumber)}&email=${encodeURIComponent(email)}`}
                    className="btn btn--outline-dark btn--sm"
                  >
                    Track order <ArrowRightIcon size={14} />
                  </Link>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
