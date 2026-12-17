"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import Logo from "@/components/Logo";
import {
  ArrowRightIcon,
  BoxIcon,
  CloseIcon,
  DashboardIcon,
  InboxIcon,
  LogOutIcon,
  MenuIcon,
  OrdersIcon,
  TagIcon,
  UsersIcon,
} from "@/components/icons";

export default function AdminShell({
  children,
  pendingChats,
}: {
  children: ReactNode;
  pendingChats: number;
}) {
  const pathname = usePathname() || "/admin";
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const nav = [
    { href: "/admin", label: "Overview", icon: DashboardIcon, exact: true },
    { href: "/admin/orders", label: "Orders", icon: OrdersIcon },
    { href: "/admin/products", label: "Products", icon: BoxIcon },
    { href: "/admin/chats", label: "Live chats", icon: InboxIcon, badge: pendingChats },
    { href: "/admin/customers", label: "Customers", icon: UsersIcon },
    { href: "/admin/discounts", label: "Discounts", icon: TagIcon },
  ];

  const title = pathname.startsWith("/admin/products/new")
    ? "Add product"
    : /^\/admin\/products\/\d+/.test(pathname)
      ? "Edit product"
      : /^\/admin\/orders\/\d+/.test(pathname)
        ? "Order details"
        : nav.find((n) => (n.exact ? pathname === n.href : pathname.startsWith(n.href)))
            ?.label || "Admin";

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  const logout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } finally {
      router.push("/admin/login");
      router.refresh();
    }
  };

  return (
    <div className="admin-shell">
      {open && (
        <button
          className="admin-sidebar-backdrop"
          aria-label="Close admin menu"
          onClick={() => setOpen(false)}
        />
      )}

      <aside className={`admin-sidebar ${open ? "is-open" : ""}`}>
        <div className="admin-sidebar-head">
          <Link href="/admin" onClick={() => setOpen(false)}>
            <Logo className="logo--admin" />
          </Link>
          <button
            className="admin-sidebar-close"
            onClick={() => setOpen(false)}
            aria-label="Close admin menu"
          >
            <CloseIcon size={20} />
          </button>
        </div>

        <div className="admin-sidebar-label">Manage store</div>
        <nav className="admin-nav" aria-label="Admin navigation">
          {nav.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`admin-nav-link ${isActive(item.href, item.exact) ? "is-active" : ""}`}
              >
                <Icon size={19} />
                <span>{item.label}</span>
                {item.badge ? <em className="admin-nav-badge">{item.badge}</em> : null}
              </Link>
            );
          })}
        </nav>

        <div className="admin-sidebar-foot">
          <Link href="/" target="_blank" className="admin-store-link">
            <span>View storefront</span>
            <ArrowRightIcon size={16} />
          </Link>
          <button type="button" className="admin-logout" onClick={logout} disabled={loggingOut}>
            <LogOutIcon size={18} />
            <span>{loggingOut ? "Signing out…" : "Sign out"}</span>
          </button>
          <div className="admin-user">
            <span className="admin-user-avatar">A</span>
            <div>
              <strong>Store admin</strong>
              <small>ABS &amp; AMDO London</small>
            </div>
          </div>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <button
            className="admin-burger"
            onClick={() => setOpen(true)}
            aria-label="Open admin menu"
          >
            <MenuIcon size={22} />
          </button>
          <h1>{title}</h1>
          <div className="admin-topbar-right">
            <Link href="/" target="_blank" className="admin-topbar-store">
              View store <ArrowRightIcon size={14} />
            </Link>
            <span className="admin-avatar">A</span>
          </div>
        </header>
        <div className="admin-content">{children}</div>
      </div>
    </div>
  );
}
