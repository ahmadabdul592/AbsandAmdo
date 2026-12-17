import { getDb } from "./db";
import type { Category, ProductDetail, Variant } from "./types";
import { slugify } from "./utils";

export interface ProductInput {
  name: string;
  slug: string;
  category: Category;
  price: number;
  compareAtPrice: number | null;
  shortDescription: string;
  description: string;
  image: string;
  gallery: string[];
  variants: Variant[];
  details: ProductDetail[];
  badge: string | null;
  stock: number;
  rating: number;
  reviewCount: number;
  featured: boolean;
  active: boolean;
}

function isImagePath(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length < 500 &&
    (value.startsWith("/") || value.startsWith("https://"))
  );
}

export function parseProductInput(
  body: Record<string, unknown>,
  existingId?: number,
): { error: string } | { data: ProductInput } {
  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (name.length < 2) return { error: "Product name is required." };

  const category = body.category;
  if (category !== "perfumes" && category !== "jallabiyas") {
    return { error: "Choose a valid category." };
  }

  if (!isImagePath(body.image)) {
    return { error: "Upload a product image or add a valid image path." };
  }

  const rawVariants = Array.isArray(body.variants) ? body.variants : [];
  const variants: Variant[] = [];
  for (const raw of rawVariants) {
    if (!raw || typeof raw !== "object") continue;
    const v = raw as Record<string, unknown>;
    const label = typeof v.label === "string" ? v.label.trim() : "";
    const price = Number(v.price);
    if (!label) return { error: "Every option needs a name (for example “50 ml” or “M”)." };
    if (!Number.isFinite(price) || !Number.isInteger(price) || price <= 0) {
      return { error: `Enter a valid price for “${label}”.` };
    }
    if (variants.some((x) => x.label.toLowerCase() === label.toLowerCase())) {
      return { error: `The option “${label}” is listed twice.` };
    }
    variants.push({ label: label.slice(0, 40), price });
  }
  if (variants.length === 0) return { error: "Add at least one option with a price." };
  if (variants.length > 12) return { error: "Use no more than 12 options." };

  const rawDetails = Array.isArray(body.details) ? body.details : [];
  const details: ProductDetail[] = [];
  for (const raw of rawDetails) {
    if (!raw || typeof raw !== "object") continue;
    const d = raw as Record<string, unknown>;
    const label = typeof d.label === "string" ? d.label.trim() : "";
    const value = typeof d.value === "string" ? d.value.trim() : "";
    if (label && value) details.push({ label: label.slice(0, 60), value: value.slice(0, 240) });
  }

  const gallery = Array.isArray(body.gallery)
    ? body.gallery.filter(isImagePath).filter((g) => g !== body.image).slice(0, 6)
    : [];

  const compareAtRaw = body.compareAtPrice;
  let compareAtPrice: number | null = null;
  if (compareAtRaw !== null && compareAtRaw !== undefined && compareAtRaw !== "") {
    const n = Number(compareAtRaw);
    if (Number.isFinite(n) && n > 0) compareAtPrice = Math.round(n);
  }

  const stock = Math.max(0, Math.floor(Number(body.stock) || 0));
  const ratingRaw = Number(body.rating);
  const rating = Number.isFinite(ratingRaw) && ratingRaw > 0 && ratingRaw <= 5 ? ratingRaw : 5;
  const reviewCount = Math.max(0, Math.floor(Number(body.reviewCount) || 0));

  const db = getDb();
  const base = slugify(
    (typeof body.slug === "string" && body.slug) || name,
  ) || "product";
  let slug = base;
  let counter = 2;
  while (true) {
    const conflict = existingId
      ? db
          .prepare("SELECT id FROM products WHERE slug = ? AND id != ?")
          .get(slug, existingId)
      : db.prepare("SELECT id FROM products WHERE slug = ?").get(slug);
    if (!conflict) break;
    slug = `${base}-${counter++}`;
  }

  const badge =
    typeof body.badge === "string" && body.badge.trim()
      ? body.badge.trim().slice(0, 30)
      : null;

  return {
    data: {
      name: name.slice(0, 140),
      slug,
      category,
      price: Math.min(...variants.map((v) => v.price)),
      compareAtPrice,
      shortDescription:
        typeof body.shortDescription === "string"
          ? body.shortDescription.trim().slice(0, 260)
          : "",
      description:
        typeof body.description === "string"
          ? body.description.trim().slice(0, 6000)
          : "",
      image: body.image,
      gallery,
      variants,
      details,
      badge,
      stock,
      rating,
      reviewCount,
      featured: Boolean(body.featured),
      active: body.active === undefined ? true : Boolean(body.active),
    },
  };
}
