import Link from "next/link";
import {
  AlertIcon,
  ArrowRightIcon,
  BoxIcon,
  InboxIcon,
  OrdersIcon,
  PlusIcon,
  TrendIcon,
} from "@/components/icons";
import { getDashboardStats } from "@/lib/db";
import { formatDate, formatMoney, orderStatusLabel } from "@/lib/utils";

export default function AdminDashboardPage() {
  const stats = getDashboardStats();
  const maxSale = Math.max(...stats.salesByDay.map((d) => d.total), 1);

  const cards = [
    {
      label: "Total revenue",
      value: formatMoney(stats.revenue),
      note: "Paid orders, all time",
      icon: TrendIcon,
      tone: "gold",
    },
    {
      label: "Paid orders",
      value: String(stats.paidOrders),
      note: `${stats.totalOrders} orders placed in total`,
      icon: OrdersIcon,
      tone: "ink",
    },
    {
      label: "Average order value",
      value: formatMoney(stats.avgOrderValue),
      note: "Across paid orders",
      icon: BoxIcon,
      tone: "sage",
    },
    {
      label: "Live chat queue",
      value: String(stats.waitingChats),
      note: stats.waitingChats > 0 ? "Clients waiting for a reply" : "No one waiting",
      icon: InboxIcon,
      tone: "berry",
    },
  ];

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <div>
          <span className="admin-eyebrow">Overview</span>
          <h2>Welcome back</h2>
          <p>Here is how the house is performing today.</p>
        </div>
        <div className="admin-head-actions">
          <Link href="/admin/chats" className="btn-admin btn-admin--light">
            <InboxIcon size={17} /> Open chat inbox
          </Link>
          <Link href="/admin/products/new" className="btn-admin btn-admin--gold">
            <PlusIcon size={17} /> Add product
          </Link>
        </div>
      </div>

      <div className="stat-grid">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div className={`stat-card stat-card--${card.tone}`} key={card.label}>
              <div className="stat-top">
                <span>{card.label}</span>
                <span className="stat-icon">
                  <Icon size={18} />
                </span>
              </div>
              <strong>{card.value}</strong>
              <small>{card.note}</small>
            </div>
          );
        })}
      </div>

      <div className="admin-grid admin-grid--dashboard">
        <section className="admin-card">
          <div className="admin-card-head">
            <div>
              <h3>Sales — last 7 days</h3>
              <p>Paid order value per day</p>
            </div>
            <span className="admin-pill admin-pill--muted">GBP</span>
          </div>
          <div className="bar-chart">
            {stats.salesByDay.map((d) => (
              <div className="bar-col" key={d.day}>
                <span className="bar-value">{d.total > 0 ? formatMoney(d.total) : ""}</span>
                <div className="bar-track">
                  <div
                    className={`bar-fill ${d.total === 0 ? "bar-fill--empty" : ""}`}
                    style={{ height: `${Math.max(d.total > 0 ? 8 : 2, (d.total / maxSale) * 100)}%` }}
                  />
                </div>
                <span className="bar-label">{d.day}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="admin-card">
          <div className="admin-card-head">
            <div>
              <h3>Low stock</h3>
              <p>Active pieces with 10 or fewer left</p>
            </div>
            <Link href="/admin/products" className="admin-link">
              All products <ArrowRightIcon size={14} />
            </Link>
          </div>
          {stats.lowStock.length === 0 ? (
            <div className="admin-empty">
              <BoxIcon size={24} />
              <p>All products are well stocked.</p>
            </div>
          ) : (
            <div className="low-stock-list">
              {stats.lowStock.slice(0, 5).map((p) => (
                <Link href={`/admin/products/${p.id}`} className="low-stock-row" key={p.id}>
                  <img src={p.image} alt="" />
                  <div>
                    <strong>{p.name}</strong>
                    <span>{formatMoney(p.price)}</span>
                  </div>
                  <span className={`stock-tag ${p.stock <= 3 ? "stock-tag--red" : "stock-tag--amber"}`}>
                    {p.stock} left
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>

      <div className="admin-grid admin-grid--2">
        <section className="admin-card">
          <div className="admin-card-head">
            <div>
              <h3>Recent orders</h3>
              <p>Latest activity from the storefront</p>
            </div>
            <Link href="/admin/orders" className="admin-link">
              View all <ArrowRightIcon size={14} />
            </Link>
          </div>
          {stats.recentOrders.length === 0 ? (
            <div className="admin-empty">
              <OrdersIcon size={24} />
              <p>No orders yet. They will appear here.</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Date</th>
                    <th>Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentOrders.map((o) => (
                    <tr key={o.id}>
                      <td>
                        <Link href={`/admin/orders/${o.id}`} className="admin-order-link">
                          {o.orderNumber}
                        </Link>
                      </td>
                      <td>{o.customerName}</td>
                      <td>{formatDate(o.createdAt)}</td>
                      <td>
                        <strong>{formatMoney(o.total)}</strong>
                      </td>
                      <td>
                        <span className={`status-pill status-pill--${o.status}`}>
                          {orderStatusLabel(o.status)}
                        </span>
                      </td>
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
              <h3>Best sellers</h3>
              <p>By revenue from paid orders</p>
            </div>
          </div>
          {stats.topProducts.length === 0 ? (
            <div className="admin-empty">
              <TrendIcon size={24} />
              <p>Best sellers will appear after your first paid order.</p>
            </div>
          ) : (
            <div className="best-list">
              {stats.topProducts.map((p, i) => (
                <div className="best-row" key={p.name}>
                  <span className="best-rank">{String(i + 1).padStart(2, "0")}</span>
                  <img src={p.image} alt="" />
                  <div className="best-info">
                    <strong>{p.name}</strong>
                    <span>{p.units} sold</span>
                  </div>
                  <strong className="best-revenue">{formatMoney(p.revenue)}</strong>
                </div>
              ))}
            </div>
          )}
          {stats.lowStock.length > 0 && (
            <div className="admin-alert">
              <AlertIcon size={17} />
              <span>
                {stats.lowStock.length} {stats.lowStock.length === 1 ? "piece needs" : "pieces need"} restocking soon.
              </span>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
