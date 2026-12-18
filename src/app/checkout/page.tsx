import type { Metadata } from "next";
import { redirect } from "next/navigation";
import CheckoutClient from "@/components/CheckoutClient";
import { COUNTRIES, SHIPPING } from "@/lib/config";
import { getCustomerAccountByEmail } from "@/lib/db";
import { getCustomerSessionEmail } from "@/lib/customerAuth";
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
  const email = await getCustomerSessionEmail();
  const account = email ? getCustomerAccountByEmail(email) : null;
  if (!account) redirect("/account?next=/checkout");
  return (
    <CheckoutClient
      stripe={stripeEnabled()}
      cancelled={sp.cancelled === "1"}
      countries={[...COUNTRIES]}
      shipping={{ ...SHIPPING }}
      account={{ name: account.name, email: account.email }}
    />
  );
}
