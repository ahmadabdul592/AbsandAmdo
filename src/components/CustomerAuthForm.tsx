"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowRightIcon, GoogleIcon, LockIcon } from "./icons";

export default function CustomerAuthForm({
  next = "/account",
  oauthError = "",
}: {
  next?: string;
  oauthError?: string;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"register" | "login">("register");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError("");
    setLoading(true);
    try {
      const endpoint =
        mode === "register" ? "/api/account/register" : "/api/account/login";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          mode === "register"
            ? { name, email, password, confirmPassword }
            : { email, password },
        ),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Could not continue.");
        setLoading(false);
        return;
      }
      router.push(next);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="customer-auth-card">
      <div className="customer-auth-tabs" role="tablist">
        <button
          type="button"
          className={mode === "register" ? "is-active" : ""}
          onClick={() => {
            setMode("register");
            setError("");
          }}
        >
          Create account
        </button>
        <button
          type="button"
          className={mode === "login" ? "is-active" : ""}
          onClick={() => {
            setMode("login");
            setError("");
          }}
        >
          Sign in
        </button>
      </div>
      <form onSubmit={submit} noValidate>
        <h2>{mode === "register" ? "Create your account" : "Welcome back"}</h2>
        <p>
          {mode === "register"
            ? "Create an account before checkout so you can view and track every order."
            : "Sign in to continue to checkout and view your orders."}
        </p>
        {oauthError && (
          <div className="notice notice--error" role="alert">
            {oauthError}
          </div>
        )}
        <div className="customer-social-buttons">
          <a
            href="/api/account/oauth/google"
            className="customer-social-button"
          >
            <GoogleIcon size={18} /> Continue with Google
          </a>
        </div>
        <div className="customer-auth-divider"><span>or use email</span></div>
        {mode === "register" && (
          <div className="field">
            <label htmlFor="customer-name">Full name</label>
            <input
              id="customer-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              placeholder="Your full name"
            />
          </div>
        )}
        <div className="field">
          <label htmlFor="customer-email">Email address</label>
          <input
            id="customer-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            placeholder="you@example.com"
          />
        </div>
        <div className="field">
          <label htmlFor="customer-password">Password</label>
          <div className="customer-password-wrap">
            <LockIcon size={17} />
            <input
              id="customer-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === "register" ? "new-password" : "current-password"}
              placeholder={mode === "register" ? "At least 8 characters" : "Your password"}
            />
          </div>
        </div>
        {mode === "register" && (
          <div className="field">
            <label htmlFor="customer-confirm-password">Confirm password</label>
            <input
              id="customer-confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              placeholder="Repeat your password"
            />
          </div>
        )}
        {error && (
          <div className="notice notice--error" role="alert">
            {error}
          </div>
        )}
        <button
          type="submit"
          className="btn btn--gold btn--lg btn--block"
          disabled={loading}
        >
          {loading
            ? "Please wait…"
            : mode === "register"
              ? "Create account"
              : "Sign in"}
          {!loading && <ArrowRightIcon size={16} />}
        </button>
      </form>
    </div>
  );
}
