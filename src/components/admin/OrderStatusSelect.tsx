"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ORDER_STATUSES, orderStatusLabel } from "@/lib/utils";

export default function OrderStatusSelect({
  orderId,
  status,
}: {
  orderId: number;
  status: string;
}) {
  const router = useRouter();
  const [value, setValue] = useState(status);
  const [busy, setBusy] = useState(false);

  const change = async (next: string) => {
    const previous = value;
    setValue(next);
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      if (!res.ok) {
        const data = await res.json();
        setValue(previous);
        window.alert(data.error || "Could not update the order status.");
      } else {
        router.refresh();
      }
    } catch {
      setValue(previous);
      window.alert("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <select
      className={`status-select status-select--${value}`}
      value={value}
      onChange={(e) => change(e.target.value)}
      disabled={busy}
      aria-label="Order status"
    >
      {ORDER_STATUSES.map((s) => (
        <option key={s} value={s}>
          {orderStatusLabel(s)}
        </option>
      ))}
    </select>
  );
}
