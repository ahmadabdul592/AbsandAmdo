import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon, MailIcon, MapPinIcon, PhoneIcon } from "@/components/icons";
import OrderControls from "@/components/admin/OrderControls";
import { getOrderById } from "@/lib/db";
import { formatDateTime, formatMoney, orderStatusLabel } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Order details | Admin",
};

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const orderId = Number(id);
  const order = Number.isFinite(orderId) ? getOrderById(orderId) : null;
  if (!order) notFound();

  return (
    <div className="admin-page">
      <Link href="/admin/orders" className="admin-back">
        <ArrowLeftIcon size={15} /> Back to orders
      </Link>

      <div className="admin-page-head">
        <div>
          <span className="admin-eyebrow">Order {order.orderNumber}</span>
          <h2>{order.customerName}</h2>
          <p>
            Placed {formatDateTime(order.createdAt)} · {order.items.length}{" "}
            {order.items.length === 1 ? "line item" : "line items"}
          </p>
        </div>
        <div className="order-head-pills">
          <span className={`status-pill status-pill--${order.status}`}>
            {orderStatusLabel(order.status)}
          </span>
          <span className={`pay-pill pay-pill--${order.paymentStatus}`}>
            {order.paymentStatus}
          </span>
        </div>
      </div>

      <div className="admin-order-grid">
        <div className="admin-order-main">
          <section className="admin-card">
            <div className="admin-card-head">
              <h3>Items ordered</h3>
            </div>
            <div className="table-wrap">
              <table className="admin-table admin-table--items">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Option</th>
                    <th>Unit price</th>
                    <th>Qty</th>
                    <th className="align-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div className="product-cell">
                          <img src={item.image} alt="" className="admin-thumb" />
                          <strong>{item.name}</strong>
                        </div>
                      </td>
                      <td>{item.variant}</td>
                      <td>{formatMoney(item.price)}</td>
                      <td>{item.quantity}</td>
                      <td className="align-right">
                        <strong>{formatMoney(item.price * item.quantity)}</strong>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <dl className="summary-rows admin-summary-rows">
              <div>
                <dt>Subtotal</dt>
                <dd>{formatMoney(order.subtotal)}</dd>
              </div>
              {order.discountAmount > 0 && (
                <div className="summary-discount">
                  <dt>Discount {order.discountCode ? `(${order.discountCode})` : ""}</dt>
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
                <dt>Order total</dt>
                <dd>{formatMoney(order.total)}</dd>
              </div>
            </dl>
          </section>

          <section className="admin-card">
            <div className="admin-card-head">
              <h3>Payment</h3>
            </div>
            <div className="payment-facts">
              <div>
                <span>Provider</span>
                <strong>
                  {order.paymentProvider === "stripe"
                    ? "Stripe"
                    : "Test gateway (no real charge)"}
                </strong>
              </div>
              <div>
                <span>Payment status</span>
                <strong>{order.paymentStatus}</strong>
              </div>
              <div>
                <span>Reference</span>
                <strong className="mono">{order.paymentRef || "—"}</strong>
              </div>
              <div>
                <span>Last updated</span>
                <strong>{formatDateTime(order.updatedAt)}</strong>
              </div>
            </div>
          </section>
        </div>

        <aside className="admin-order-side">
          <section className="admin-card info-facts-card">
            <h3>Customer</h3>
            <p className="info-facts-name">{order.customerName}</p>
            <p>
              <MailIcon size={15} /> <a href={`mailto:${order.email}`}>{order.email}</a>
            </p>
            <p>
              <PhoneIcon size={15} /> {order.phone || "No phone provided"}
            </p>
          </section>

          <section className="admin-card info-facts-card">
            <h3>Delivery address</h3>
            <p className="info-facts-address">
              <MapPinIcon size={15} />
              <span>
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
              </span>
            </p>
            {order.notes && (
              <div className="admin-order-notes">
                <span>Order notes</span>
                <p>{order.notes}</p>
              </div>
            )}
          </section>

          <OrderControls
            orderId={order.id}
            status={order.status}
            paymentStatus={order.paymentStatus}
            paymentProvider={order.paymentProvider}
          />
        </aside>
      </div>
    </div>
  );
}
