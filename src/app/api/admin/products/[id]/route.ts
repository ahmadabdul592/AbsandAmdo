import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getDb, getProductById } from "@/lib/db";
import { parseProductInput } from "@/lib/productInput";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }
  const { id: idRaw } = await params;
  const id = Number(idRaw);
  const existing = getProductById(id, true);
  if (!existing) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const parsed = parseProductInput(body, id);
  if ("error" in parsed) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }
  const p = parsed.data;
  getDb()
    .prepare(
      `UPDATE products SET
        name = ?, slug = ?, category = ?, price = ?, compare_at_price = ?,
        short_description = ?, description = ?, image = ?, gallery = ?,
        variants = ?, details = ?, badge = ?, stock = ?, rating = ?,
        review_count = ?, featured = ?, active = ?
       WHERE id = ?`,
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
      id,
    );
  return NextResponse.json({ ok: true, product: getProductById(id, true) });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }
  const { id: idRaw } = await params;
  const id = Number(idRaw);
  const existing = getProductById(id, true);
  if (!existing) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }
  let body: { active?: boolean; featured?: boolean };
  try {
    body = (await req.json()) as { active?: boolean; featured?: boolean };
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const sets: string[] = [];
  const values: (number | string)[] = [];
  if (typeof body.active === "boolean") {
    sets.push("active = ?");
    values.push(body.active ? 1 : 0);
  }
  if (typeof body.featured === "boolean") {
    sets.push("featured = ?");
    values.push(body.featured ? 1 : 0);
  }
  if (sets.length === 0) {
    return NextResponse.json({ error: "Nothing to update." }, { status: 400 });
  }
  values.push(id);
  getDb().prepare(`UPDATE products SET ${sets.join(", ")} WHERE id = ?`).run(...values);
  return NextResponse.json({ ok: true, product: getProductById(id, true) });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }
  const { id: idRaw } = await params;
  const id = Number(idRaw);
  getDb().prepare("DELETE FROM products WHERE id = ?").run(id);
  return NextResponse.json({ ok: true });
}
