import type { Metadata } from "next";
import CustomerAccountDashboard from "@/components/CustomerAccountDashboard";
import CustomerAuthForm from "@/components/CustomerAuthForm";
import {
  getCustomerAccountByEmail,
  getOrdersByEmail,
} from "@/lib/db";
import { getCustomerSessionEmail } from "@/lib/customerAuth";

export const metadata: Metadata = {
  title: "My Account",
  robots: { index: false, follow: false },
};

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; oauth_error?: string }>;
}) {
  const sp = await searchParams;
  const email = await getCustomerSessionEmail();
  const account = email ? getCustomerAccountByEmail(email) : null;
  const next = sp.next === "/checkout" ? "/checkout" : "/account";

  if (!account) {
    return (
      <section className="section account-auth-section">
        <div className="container account-auth-layout">
          <div className="account-auth-copy">
            <span className="eyebrow">Your ABS &amp; AMDO account</span>
            <h1>Keep every order <em>in one place.</em></h1>
            <p>
              Create an account before checkout to track deliveries, review
              order details and return to your personal order history.
            </p>
          </div>
          <CustomerAuthForm
            next={next}
            oauthError={sp.oauth_error || ""}
          />
        </div>
      </section>
    );
  }

  return (
    <CustomerAccountDashboard
      name={account.name}
      email={account.email}
      orders={getOrdersByEmail(account.email)}
    />
  );
}
