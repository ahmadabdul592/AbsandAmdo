import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import AdminLoginForm from "@/components/admin/AdminLoginForm";
import Logo from "@/components/Logo";
import { isAdmin } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Admin sign in",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  if (await isAdmin()) redirect("/admin");

  return (
    <div className="admin-login">
      <div className="admin-login-brand">
        <Link href="/" className="admin-login-logo">
          <Logo />
        </Link>
        <div className="admin-login-copy">
          <span className="eyebrow eyebrow--light">Store management</span>
          <h1>
            The house,
            <br />
            <em>behind the house.</em>
          </h1>
          <p>
            Upload new pieces, manage orders, reply to clients in live chat and
            keep the ABS &amp; AMDO collection moving.
          </p>
        </div>
        <div className="admin-login-features">
          <span>Product uploads</span>
          <span>Order management</span>
          <span>Live chat inbox</span>
          <span>Discount codes</span>
        </div>
        <p className="admin-login-copyright">
          © {new Date().getFullYear()} ABS &amp; AMDO London
        </p>
      </div>

      <div className="admin-login-panel">
        <div className="admin-login-box">
          <span className="admin-eyebrow">Admin portal</span>
          <h2>Welcome back</h2>
          <p className="admin-login-sub">
            Sign in to manage the ABS &amp; AMDO London storefront.
          </p>
          <AdminLoginForm />
          <Link href="/" className="admin-login-back">
            ← Back to storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
