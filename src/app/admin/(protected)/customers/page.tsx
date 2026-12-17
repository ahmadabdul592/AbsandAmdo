import type { Metadata } from "next";
import { MailIcon, OrdersIcon, UsersIcon } from "@/components/icons";
import { getDb, getOrders } from "@/lib/db";
import { formatDate, formatMoney } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Customers | Admin",
};

interface CustomerRow {
  name: string;
  email: string;
  phone: string;
  location: string;
  orders: number;
  spent: number;
  lastOrder: string;
}

export default function AdminCustomersPage() {
  const orders = getOrders();
  const map = new Map<string, CustomerRow>();
  for (const o of orders) {
    const key = o.email.toLowerCase();
    const current = map.get(key) || {
      name: o.customerName,
      email: o.email,
      phone: o.phone,
      location: `${o.city}, ${o.postcode}`,
      orders: 0,
      spent: 0,
      lastOrder: o.createdAt,
    };
    current.orders += 1;
    if (o.paymentStatus === "paid" && o.status !== "cancelled") {
      current.spent += o.total;
    }
    if (new Date(o.createdAt).getTime() >= new Date(current.lastOrder).getTime()) {
      current.lastOrder = o.createdAt;
      current.name = o.customerName;
      current.phone = o.phone;
      current.location = `${o.city}, ${o.postcode}`;
    }
    map.set(key, current);
  }
  const customers = Array.from(map.values()).sort(
    (a, b) => new Date(b.lastOrder).getTime() - new Date(a.lastOrder).getTime(),
  );
  const repeat = customers.filter((c) => c.orders > 1).length;

  const subscribers = getDb()
    .prepare("SELECT email, created_at AS createdAt FROM subscribers ORDER BY created_at DESC")
    .all() as { email: string; createdAt: string }[];

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <div>
          <span className="admin-eyebrow">Audience</span>
          <h2>Customers</h2>
          <p>Everyone who has placed an order or joined the inner circle.</p>
        </div>
      </div>

      <div className="stat-grid stat-grid--3">
        <div className="stat-card stat-card--gold">
          <div className="stat-top">
            <span>Customers</span>
            <span className="stat-icon">
              <UsersIcon size={18} />
            </span>
          </div>
          <strong>{customers.length}</strong>
          <small>Unique email addresses at checkout</small>
        </div>
        <div className="stat-card stat-card--sage">
          <div className="stat-top">
            <span>Returning clients</span>
            <span className="stat-icon">
              <OrdersIcon size={18} />
            </span>
          </div>
          <strong>{repeat}</strong>
          <small>More than one order placed</small>
        </div>
        <div className="stat-card stat-card--ink">
          <div className="stat-top">
            <span>Newsletter subscribers</span>
            <span className="stat-icon">
              <MailIcon size={18} />
            </span>
          </div>
          <strong>{subscribers.length}</strong>
          <small>Joined from the storefront</small>
        </div>
      </div>

      <section className="admin-card">
        <div className="admin-card-head">
          <div>
            <h3>Customer list</h3>
            <p>Built automatically from store orders</p>
          </div>
        </div>
        {customers.length === 0 ? (
          <div className="admin-empty">
            <UsersIcon size={26} />
            <p>No customers yet. They appear here after the first order.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Location</th>
                  <th>Orders</th>
                  <th>Total spent</th>
                  <th>Last order</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c.email}>
                    <td>
                      <div className="product-cell">
                        <span className="admin-avatar admin-avatar--sm">
                          {(c.name || "G").charAt(0).toUpperCase()}
                        </span>
                        <strong>{c.name}</strong>
                      </div>
                    </td>
                    <td>{c.email}</td>
                    <td>{c.phone || "—"}</td>
                    <td>{c.location}</td>
                    <td>{c.orders}</td>
                    <td>
                      <strong>{formatMoney(c.spent)}</strong>
                    </td>
                    <td>{formatDate(c.lastOrder)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="admin-card">
        <div className="admin-card-head">
          <div>
            <h3>Newsletter subscribers</h3>
            <p>Emails collected from the footer and home page sign-up forms</p>
          </div>
        </div>
        {subscribers.length === 0 ? (
          <div className="admin-empty">
            <MailIcon size={26} />
            <p>No newsletter sign-ups yet. They will appear here automatically.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Joined</th>
                </tr>
              </thead>
              <tbody>
                {subscribers.map((s) => (
                  <tr key={s.email}>
                    <td>{s.email}</td>
                    <td>{formatDate(s.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
