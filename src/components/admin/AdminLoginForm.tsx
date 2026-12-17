"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowRightIcon, LockIcon } from "@/components/icons";

export default function AdminLoginForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError("");
    if (!password) {
      setError("Enter your admin password.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
        setLoading(false);
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <form className="admin-login-form" onSubmit={submit} noValidate>
      <div className="field">
        <label htmlFor="admin-password">Admin password</label>
        <div className="admin-password-wrap">
          <LockIcon size={17} />
          <input
            id="admin-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            autoFocus
            autoComplete="current-password"
          />
        </div>
      </div>
      {error && (
        <div className="notice notice--error" role="alert">
          {error}
        </div>
      )}
      <button type="submit" className="btn btn--gold btn--block btn--lg" disabled={loading}>
        {loading ? (
          <>
            <span className="spinner spinner--sm" /> Signing in…
          </>
        ) : (
          <>
            Sign in to admin <ArrowRightIcon size={16} />
          </>
        )}
      </button>
      <p className="admin-login-hint">
        Demo password: <code>amdo-admin</code>. Set <code>ADMIN_PASSWORD</code>{" "}
        in your environment to change it before launch.
      </p>
    </form>
  );
}
