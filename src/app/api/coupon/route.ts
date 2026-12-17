import { NextResponse } from "next/server";
import { getCoupon } from "@/lib/db";
import { formatMoney } from "@/lib/utils";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const code = (searchParams.get("code") || "").trim().toUpperCase();
  const subtotal = Number(searchParams.get("subtotal") || 0);
  if (!code) return NextResponse.json({ valid: false, message: "Enter a code." }, { status: 400 });
  const coupon = getCoupon(code);
  if (!coupon || !coupon.active) {
    return NextResponse.json(
      { valid: false, message: "That code is not valid." },
      { status: 404 },
    );
  }
  if (subtotal < coupon.minSpend) {
    return NextResponse.json(
      {
        valid: false,
        message: `This code needs a minimum spend of ${formatMoney(coupon.minSpend)}.`,
      },
      { status: 400 },
    );
  }
  return NextResponse.json({
    valid: true,
    code: coupon.code,
    percent: coupon.percent,
    discount: Math.round((subtotal * coupon.percent) / 100),
    message: `${coupon.percent}% off applied.`,
  });
}
