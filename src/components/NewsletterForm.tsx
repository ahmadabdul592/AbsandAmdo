"use client";

import { useState, type FormEvent } from "react";
import { ArrowRightIcon, CheckIcon } from "./icons";

export default function NewsletterForm({
  variant = "dark",
}: {
  variant?: "dark" | "light" | "footer";
}) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === "loading") return;
    setStatus("loading");
    setMessage("");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setStatus("error");
        setMessage(data.error || "Could not subscribe. Try again.");
        return;
      }
      setStatus("done");
      setMessage(data.message || "You are on the list.");
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("Something went wrong. Please try again.");
    }
  };

  if (status === "done") {
    return (
      <div className={`newsletter-done newsletter-done--${variant}`} role="status">
        <span className="newsletter-done-icon">
          <CheckIcon size={18} />
        </span>
        <div>
          <strong>Welcome to the house.</strong>
          <p>{message}</p>
        </div>
      </div>
    );
  }

  return (
    <form className={`newsletter-form newsletter-form--${variant}`} onSubmit={submit}>
      <div className="newsletter-field">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your email address"
          aria-label="Email address"
        />
        <button type="submit" disabled={status === "loading"} aria-label="Subscribe">
          {status === "loading" ? (
            <span className="spinner spinner--sm" />
          ) : (
            <>
              <span>Subscribe</span>
              <ArrowRightIcon size={17} />
            </>
          )}
        </button>
      </div>
      {status === "error" && (
        <p className="newsletter-error" role="alert">
          {message}
        </p>
      )}
    </form>
  );
}
