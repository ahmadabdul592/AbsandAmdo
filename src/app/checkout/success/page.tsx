import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ClearCart from "@/components/ClearCart";
import { ArrowRightIcon, CheckIcon, ClockIcon, TruckIcon } from "@/components/icons";
import {
  getOrderByNumber,
  markOrderPaid,
} from "@/lib/db";
import {
  retrieveStripeSession,
  stripeEnabled,
} from "@/lib/stripe";
import { STORE } from "@/lib/config";
import type { OrderWithItems } from "@/lib/types";
import { formatDate, formatMoney, orderStatusLabel } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Order confirmation",
  robots: { index: false, follow: false },
};

export default async function SuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string; session_id?: string; token?: string }>;
}) {
  const sp = await searchParams;
  const orderNumber = (sp.order || "").trim().toUpperCase();
  let order: OrderWithItems | null = orderNumber ? getOrderByNumber(orderNumber) : null;
  if (!order) notFound();

  if (
    order.paymentProvider === "stripe" &&
    order.paymentStatus !== "paid" &&
    sp.session_id &&
    stripeEnabled()
  ) {
    try {
      const session = await retrieveStripeSession(sp.session_id);
      if (
        session.payment_status === "paid" &&
        session.metadata?.order_number === order.orderNumber
      ) {
        order = markOrderPaid(order.orderNumber, "stripe", session.id);
      }
    } catch (error) {
      console.error("Stripe session verification failed:", error);
    }
  }
  if (!order) notFound();

  const paid = order.paymentStatus === "paid";
  const token = typeof sp.token === "string" ? sp.token : "";
  const firstName = order.customerName.split(" ")[0] || "friend";
  const canRetryTest = !paid && order.paymentProvider === "test" && token === order.accessToken;
  const refreshHref = `/checkout/success?order=${encodeURIComponent(order.orderNumber)}${
    token ? `&token=${encodeURIComponent(token)}` : ""
  }${sp.session_id ? `&session_id=${encodeURIComponent(sp.session_id)}` : ""}`;

  return (
    <>
      <ClearCart clear={paid} />
      <section className="section success-section">
        <div className="container container--narrow">
          <div className={`success-card ${paid ? "" : "success-card--pending"}`}>
            <span className="success-icon">
              {paid ? <CheckIcon size={30} /> : <ClockIcon size={28} />}
            </span>
            <span className="eyebrow">{paid ? "Order confirmed" : "Payment pending"}</span>
            <h1>
              {paid ? (
                <>
                  Thank you, <em>{firstName}.</em>
                </>
              ) : (
                "Almost there."
              )}
            </h1>
            {paid ? (
              <p className="success-lead">
                Your order <strong>{order.orderNumber}</strong> is confirmed.
                Our team will prepare it by hand in our London studio and update
                its status as it moves.
              </p>
            ) : (
              <p className="success-lead">
                Your order <strong>{order.orderNumber}</strong> is reserved, but
                payment is not yet confirmed. Complete payment to secure your
                pieces.
              </p>
            )}

            <div className="success-meta">
              <div>
                <span>Order number</span>
                <strong>{order.orderNumber}</strong>
              </div>
              <div>
                <span>Date</span>
                <strong>{formatDate(order.createdAt)}</strong>
              </div>
              <div>
                <span>Payment</span>
                <strong className={paid ? "text-success" : "text-warn"}>
                  {paid
                    ? `Paid · ${
                        order.paymentProvider === "stripe" ? "Stripe" : "Test gateway"
                      }`
                    : "Awaiting payment"}
                </strong>
              </div>
              <div>
                <span>Order status</span>
                <strong>{orderStatusLabel(order.status)}</strong>
              </div>
            </div>

            {!paid && (
              <div className="success-actions">
                {canRetryTest ? (
                  <Link
                    href={`/checkout/pay/${order.orderNumber}?token=${encodeURIComponent(token)}`}
                    className="btn btn--gold"
                  >
                    Complete payment <ArrowRightIcon size={16} />
                  </Link>
                ) : (
                  <Link href={refreshHref} className="btn btn--gold">
                    Refresh payment status <ArrowRightIcon size={16} />
                  </Link>
                )}
                <Link href="/shop" className="btn btn--outline-dark">
                  Continue shopping
                </Link>
              </div>
            )}

            <div className="success-details">
              <div className="success-block">
                <h2>Your order</h2>
                <div className="success-items">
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
                </div>
                <dl className="summary-rows">
                  <div>
                    <dt>Subtotal</dt>
                    <dd>{formatMoney(order.subtotal)}</dd>
                  </div>
                  {order.discountAmount > 0 && (
                    <div className="summary-discount">
                      <dt>Discount ({order.discountCode})</dt>
                      <dd>−{formatMoney(order.discountAmount)}</dd>
                    </div>
                  )}
                  <div>
                    <dt>
                      {order.shippingMethod === "express"
                        ? "Express UK delivery"
                        : "Standard UK delivery"}
                    </dt>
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

              <div className="success-block success-block--side">
                <h2>Delivery details</h2>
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
                  {order.city}
                  <br />
                  {order.postcode}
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
                {order.notes && (
                  <p className="success-notes">
                    <strong>Order notes:</strong> {order.notes}
                  </p>
                )}
                <div className="success-block-actions">
                  <Link
                    href={`/track?order=${encodeURIComponent(order.orderNumber)}&email=${encodeURIComponent(order.email)}`}
                    className="btn btn--dark btn--block"
                  >
                    Track this order <ArrowRightIcon size={16} />
                  </Link>
                  <Link href="/shop" className="btn btn--outline-dark btn--block">
                    Continue shopping
                  </Link>
                </div>
              </div>
            </div>

            <p className="success-help">
              Need to change something? Use the chat button or email{" "}
              <a href={`mailto:${STORE.email}`}>{STORE.email}</a>{" "}
              with your order number.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
