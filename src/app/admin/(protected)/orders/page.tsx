import type { Metadata } from "next";
import Link from "next/link";
import { OrdersIcon } from "@/components/icons";
import OrderStatusSelect from "@/components/admin/OrderStatusSelect";
import { getOrders } from "@/lib/db";
import { formatDate, formatMoney, ORDER_STATUSES, orderStatusLabel } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Orders | Admin",
};

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const sp = await searchParams;
  const status =
    sp.status && (ORDER_STATUSES as readonly string[]).includes(sp.status)
      ? sp.status
      : "all";
  const all = getOrders();
  const orders = status === "all" ? all : all.filter((o) => o.status === status);
  const paid = all.filter((o) => o.paymentStatus === "paid" && o.status !== "cancelled");
  const revenue = paid.reduce((sum, o) => sum + o.total, 0);
  const toFulfil = all.filter(
    (o) => o.paymentStatus === "paid" && (o.status === "pending" || o.status === "processing"),
  ).length;

  const tabs = [
    { value: "all", label: "All", count: all.length },
    ...ORDER_STATUSES.map((s) => ({
      value: s,
      label: orderStatusLabel(s),
      count: all.filter((o) => o.status === s).length,
    })),
  ];

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <div>
          <span className="admin-eyebrow">Sales</span>
          <h2>Orders</h2>
          <p>Track payments, update fulfilment status and open any order for details.</p>
        </div>
      </div>

      <div className="orders-summary">
        <div>
          <span>Paid revenue</span>
          <strong>{formatMoney(revenue)}</strong>
        </div>
        <div>
          <span>Paid orders</span>
          <strong>{paid.length}</strong>
        </div>
        <div>
          <span>To fulfil</span>
          <strong>{toFulfil}</strong>
        </div>
        <div>
          <span>Awaiting payment</span>
          <strong>{all.filter((o) => o.paymentStatus === "unpaid").length}</strong>
        </div>
      </div>

      <section className="admin-card">
        <div className="admin-filter-tabs admin-filter-tabs--orders">
          {tabs.map((tab) => (
            <Link
              key={tab.value}
              href={tab.value === "all" ? "/admin/orders" : `/admin/orders?status=${tab.value}`}
              className={status === tab.value ? "is-active" : ""}
            >
              {tab.label} <span>{tab.count}</span>
            </Link>
          ))}
        </div>

        {orders.length === 0 ? (
          <div className="admin-empty">
            <OrdersIcon size={28} />
            <p>No orders with this status yet.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="admin-table admin-table--orders">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th className="align-right">View</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => {
                  const qty = o.items.reduce((sum, i) => sum + i.quantity, 0);
                  return (
                    <tr key={o.id}>
                      <td>
                        <Link href={`/admin/orders/${o.id}`} className="admin-order-link">
                          {o.orderNumber}
                        </Link>
                      </td>
                      <td>
                        <strong>{o.customerName}</strong>
                        <small className="cell-sub">{o.email}</small>
                      </td>
                      <td>{formatDate(o.createdAt)}</td>
                      <td>{qty}</td>
                      <td>
                        <strong>{formatMoney(o.total)}</strong>
                      </td>
                      <td>
                        <span className={`pay-pill pay-pill--${o.paymentStatus}`}>
                          {o.paymentStatus}
                        </span>
                      </td>
                      <td>
                        <OrderStatusSelect orderId={o.id} status={o.status} />
                      </td>
                      <td>
                        <Link
                          href={`/admin/orders/${o.id}`}
                          className="btn-admin btn-admin--light btn-admin--sm"
                        >
                          Open
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
