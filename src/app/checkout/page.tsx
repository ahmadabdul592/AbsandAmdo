import type { Metadata } from "next";
import CheckoutClient from "@/components/CheckoutClient";
import { COUNTRIES, SHIPPING } from "@/lib/config";
import { stripeEnabled } from "@/lib/stripe";

export const metadata: Metadata = {
  title: "Secure Checkout",
  robots: { index: false, follow: false },
};

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ cancelled?: string }>;
}) {
  const sp = await searchParams;
  return (
    <CheckoutClient
      stripe={stripeEnabled()}
      cancelled={sp.cancelled === "1"}
      countries={[...COUNTRIES]}
      shipping={{ ...SHIPPING }}
    />
  );
}
