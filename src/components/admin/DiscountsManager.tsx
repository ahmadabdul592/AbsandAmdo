"use client";

import { useState, type FormEvent } from "react";
import { PlusIcon, TagIcon, TrashIcon } from "@/components/icons";
import type { Coupon } from "@/lib/types";
import { formatMoney } from "@/lib/utils";

export default function DiscountsManager({
  initialCoupons,
}: {
  initialCoupons: Coupon[];
}) {
  const [coupons, setCoupons] = useState<Coupon[]>(initialCoupons);
  const [code, setCode] = useState("");
  const [percent, setPercent] = useState("");
  const [minSpend, setMinSpend] = useState("");
  const [active, setActive] = useState(true);
  const [busy, setBusy] = useState(false);
  const [busyCode, setBusyCode] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setMessage(null);
    const cleanCode = code.trim().toUpperCase();
    const percentNumber = Number(percent);
    if (!/^[A-Z0-9_-]{3,24}$/.test(cleanCode)) {
      setMessage({ type: "err", text: "Use 3–24 letters or numbers for the code." });
      return;
    }
    if (!Number.isFinite(percentNumber) || percentNumber < 1 || percentNumber > 90) {
      setMessage({ type: "err", text: "Discount must be between 1% and 90%." });
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/admin/discounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: cleanCode,
          percent: Math.round(percentNumber),
          minSpend: Math.round((Number(minSpend) || 0) * 100),
          active,
        }),
      });
      const data = (await res.json()) as { coupons?: Coupon[]; error?: string };
      if (!res.ok || !data.coupons) {
        setMessage({ type: "err", text: data.error || "Could not save the code." });
      } else {
        setCoupons(data.coupons);
        setMessage({ type: "ok", text: `${cleanCode} is live and ready to use at checkout.` });
        setCode("");
        setPercent("");
        setMinSpend("");
        setActive(true);
      }
    } catch {
      setMessage({ type: "err", text: "Network error. Please try again." });
    } finally {
      setBusy(false);
    }
  };

  const toggle = async (coupon: Coupon) => {
    setBusyCode(coupon.code);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/discounts", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: coupon.code, active: !coupon.active }),
      });
      const data = (await res.json()) as { coupons?: Coupon[]; error?: string };
      if (!res.ok || !data.coupons) {
        setMessage({ type: "err", text: data.error || "Could not update the code." });
      } else {
        setCoupons(data.coupons);
      }
    } catch {
      setMessage({ type: "err", text: "Network error. Please try again." });
    } finally {
      setBusyCode(null);
    }
  };

  const remove = async (coupon: Coupon) => {
    if (!window.confirm(`Delete the discount code ${coupon.code}? This cannot be undone.`)) return;
    setBusyCode(coupon.code);
    setMessage(null);
    try {
      const res = await fetch(
        `/api/admin/discounts?code=${encodeURIComponent(coupon.code)}`,
        { method: "DELETE" },
      );
      const data = (await res.json()) as { coupons?: Coupon[]; error?: string };
      if (!res.ok || !data.coupons) {
        setMessage({ type: "err", text: data.error || "Could not delete the code." });
      } else {
        setCoupons(data.coupons);
        setMessage({ type: "ok", text: `${coupon.code} deleted.` });
      }
    } catch {
      setMessage({ type: "err", text: "Network error. Please try again." });
    } finally {
      setBusyCode(null);
    }
  };

  return (
    <>
      {message && (
        <div
          className={`notice admin-notice ${message.type === "ok" ? "notice--ok" : "notice--error"}`}
          role="status"
        >
          {message.text}
        </div>
      )}

      <div className="admin-grid admin-grid--discount">
        <section className="admin-card form-card">
          <h3>Create or update a code</h3>
          <p className="field-help">
            Enter a code that already exists to update its discount, minimum
            spend or status.
          </p>
          <form onSubmit={submit} noValidate>
            <div className="field-grid">
              <div className="field">
                <label htmlFor="dc-code">Code</label>
                <input
                  id="dc-code"
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase().replace(/\s/g, ""))}
                  placeholder="EID25"
                  maxLength={24}
                />
              </div>
              <div className="field">
                <label htmlFor="dc-percent">Discount (%)</label>
                <input
                  id="dc-percent"
                  type="number"
                  min="1"
                  max="90"
                  step="1"
                  value={percent}
                  onChange={(e) => setPercent(e.target.value)}
                  placeholder="10"
                />
              </div>
              <div className="field">
                <label htmlFor="dc-min">Minimum spend (£)</label>
                <input
                  id="dc-min"
                  type="number"
                  min="0"
                  step="1"
                  value={minSpend}
                  onChange={(e) => setMinSpend(e.target.value)}
                  placeholder="0"
                />
                <span className="field-help">Enter 0 for no minimum.</span>
              </div>
              <div className="field">
                <label>Status</label>
                <label className="switch-row switch-row--compact">
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={(e) => setActive(e.target.checked)}
                  />
                  <span className="switch-ui" />
                  <div>
                    <strong>{active ? "Active" : "Paused"}</strong>
                    <small>Customers can use it at checkout.</small>
                  </div>
                </label>
              </div>
            </div>
            <button type="submit" className="btn-admin btn-admin--gold" disabled={busy}>
              <PlusIcon size={16} /> {busy ? "Saving…" : "Save discount code"}
            </button>
          </form>
        </section>

        <section className="admin-card how-card">
          <h3>How discount codes work</h3>
          <ul>
            <li>Customers enter the code at checkout and select Apply.</li>
            <li>The discount comes off the subtotal before delivery is worked out.</li>
            <li>Free UK delivery applies when the total after discount is £150 or more.</li>
            <li>Only one code can be used per order.</li>
            <li>The assistant also quotes active codes when asked in chat.</li>
          </ul>
        </section>
      </div>

      <section className="admin-card">
        <div className="admin-card-head">
          <div>
            <h3>All discount codes</h3>
            <p>{coupons.length} codes in total</p>
          </div>
        </div>
        {coupons.length === 0 ? (
          <div className="admin-empty">
            <TagIcon size={26} />
            <p>No discount codes yet. Create one above.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Discount</th>
                  <th>Minimum spend</th>
                  <th>Status</th>
                  <th className="align-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {coupons.map((c) => (
                  <tr key={c.code}>
                    <td>
                      <span className="coupon-code">{c.code}</span>
                    </td>
                    <td>
                      <strong>{c.percent}% off</strong>
                    </td>
                    <td>{c.minSpend > 0 ? formatMoney(c.minSpend) : "No minimum"}</td>
                    <td>
                      <span className={`status-pill ${c.active ? "status-pill--active" : "status-pill--muted"}`}>
                        {c.active ? "Active" : "Paused"}
                      </span>
                    </td>
                    <td>
                      <div className="row-actions">
                        <button
                          type="button"
                          className="btn-admin btn-admin--light btn-admin--sm"
                          onClick={() => toggle(c)}
                          disabled={busyCode === c.code}
                        >
                          {c.active ? "Pause" : "Activate"}
                        </button>
                        <button
                          type="button"
                          className="icon-btn-danger"
                          onClick={() => remove(c)}
                          disabled={busyCode === c.code}
                          aria-label={`Delete ${c.code}`}
                        >
                          <TrashIcon size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
