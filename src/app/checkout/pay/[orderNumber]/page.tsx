import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import TestPayForm from "@/components/TestPayForm";
import { getOrderByNumber } from "@/lib/db";

export const metadata: Metadata = {
  title: "Secure payment (test mode)",
  robots: { index: false, follow: false },
};

export default async function TestPayPage({
  params,
  searchParams,
}: {
  params: Promise<{ orderNumber: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const { orderNumber } = await params;
  const { token } = await searchParams;
  const order = getOrderByNumber(decodeURIComponent(orderNumber));
  if (!order || !token || order.accessToken !== token || order.paymentProvider !== "test") {
    notFound();
  }
  if (order.paymentStatus === "paid") {
    redirect(
      `/checkout/success?order=${encodeURIComponent(order.orderNumber)}&token=${encodeURIComponent(token)}`,
    );
  }

  const itemCount = order.items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <>
      <section className="page-hero page-hero--compact">
        <div className="container">
          <nav className="breadcrumb breadcrumb--light" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <Link href="/cart">Bag</Link>
            <span>/</span>
            <span>Payment</span>
          </nav>
          <span className="eyebrow eyebrow--light">One last step</span>
          <h1>Secure Payment</h1>
        </div>
      </section>

      <section className="section pay-section">
        <div className="container">
          {order.status === "cancelled" ? (
            <div className="shop-empty">
              <span className="cart-empty-mark">A</span>
              <h2>This order was cancelled</h2>
              <p>Please return to your bag and start checkout again.</p>
              <Link href="/cart" className="btn btn--gold">
                Back to bag
              </Link>
            </div>
          ) : (
            <TestPayForm
              orderNumber={order.orderNumber}
              token={token}
              total={order.total}
              customerName={order.customerName}
              customerEmail={order.email}
              itemCount={itemCount}
            />
          )}
        </div>
      </section>
    </>
  );
}
