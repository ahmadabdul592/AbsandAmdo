import type { Metadata } from "next";
import Link from "next/link";
import TrackForm from "@/components/TrackForm";

export const metadata: Metadata = {
  title: "Track Your Order",
  description:
    "Check the status of your ABS & AMDO London order with your order number and email address.",
};

export default async function TrackPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string; email?: string }>;
}) {
  const sp = await searchParams;
  return (
    <>
      <section className="page-hero page-hero--compact">
        <div className="container">
          <nav className="breadcrumb breadcrumb--light" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <span>Track order</span>
          </nav>
          <span className="eyebrow eyebrow--light">Client care</span>
          <h1>Track Your Order</h1>
          <p>
            Follow your pieces from our London studio to your door.
          </p>
        </div>
      </section>
      <section className="section">
        <div className="container container--narrow">
          <TrackForm
            initialOrder={(sp.order || "").toUpperCase()}
            initialEmail={sp.email || ""}
          />
        </div>
      </section>
    </>
  );
}
