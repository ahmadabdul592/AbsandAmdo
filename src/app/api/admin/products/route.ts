import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getAllProducts, getDb, getProductById } from "@/lib/db";
import { parseProductInput } from "@/lib/productInput";

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }
  return NextResponse.json({ products: getAllProducts(true) });
}

export async function POST(req: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const parsed = parseProductInput(body);
  if ("error" in parsed) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }
  const p = parsed.data;
  const db = getDb();
  const info = db
    .prepare(
      `INSERT INTO products (
        name, slug, category, price, compare_at_price, short_description, description,
        image, gallery, variants, details, badge, stock, rating, review_count,
        featured, active, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      p.name,
      p.slug,
      p.category,
      p.price,
      p.compareAtPrice,
      p.shortDescription,
      p.description,
      p.image,
      JSON.stringify(p.gallery),
      JSON.stringify(p.variants),
      JSON.stringify(p.details),
      p.badge,
      p.stock,
      p.rating,
      p.reviewCount,
      p.featured ? 1 : 0,
      p.active ? 1 : 0,
      new Date().toISOString(),
    );
  return NextResponse.json({
    ok: true,
    product: getProductById(Number(info.lastInsertRowid), true),
  });
}
