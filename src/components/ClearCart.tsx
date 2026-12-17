"use client";

import { useEffect } from "react";
import { useStore } from "./StoreProvider";

export default function ClearCart({ clear }: { clear: boolean }) {
  const { clearCart } = useStore();
  useEffect(() => {
    if (clear) clearCart();
  }, [clear, clearCart]);
  return null;
}
