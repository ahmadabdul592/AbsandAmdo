import type { Metadata } from "next";
import DiscountsManager from "@/components/admin/DiscountsManager";
import { getCoupons } from "@/lib/db";

export const metadata: Metadata = {
  title: "Discounts | Admin",
};

export default function AdminDiscountsPage() {
  const coupons = getCoupons(false);
  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <div>
          <span className="admin-eyebrow">Marketing</span>
          <h2>Discount codes</h2>
          <p>Create offers for campaigns, welcome emails and seasonal events.</p>
        </div>
      </div>
      <DiscountsManager initialCoupons={coupons} />
    </div>
  );
}
