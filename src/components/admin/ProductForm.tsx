"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ChangeEvent, type FormEvent } from "react";
import {
  BoxIcon,
  PlusIcon,
  TrashIcon,
} from "@/components/icons";
import type { Category, Product } from "@/lib/types";

interface VariantRow {
  label: string;
  price: string;
}

interface DetailRow {
  label: string;
  value: string;
}

const PERFUME_VARIANTS: VariantRow[] = [
  { label: "50 ml", price: "" },
  { label: "100 ml", price: "" },
];
const JALLABIYA_VARIANTS: VariantRow[] = ["S", "M", "L", "XL", "XXL"].map((l) => ({
  label: l,
  price: "",
}));

function clampList<T>(list: T[], fallback: T[]): T[] {
  return list.length > 0 ? list : fallback;
}

export default function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const isEdit = Boolean(product);

  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [category, setCategory] = useState<Category>(product?.category ?? "perfumes");
  const [shortDescription, setShortDescription] = useState(product?.shortDescription ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [badge, setBadge] = useState(product?.badge ?? "");
  const [image, setImage] = useState(product?.image ?? "");
  const [gallery, setGallery] = useState((product?.gallery ?? []).join("\n"));
  const [variants, setVariants] = useState<VariantRow[]>(
    product?.variants.length
      ? product.variants.map((v) => ({ label: v.label, price: String(v.price / 100) }))
      : PERFUME_VARIANTS,
  );
  const [details, setDetails] = useState<DetailRow[]>(
    product?.details.length
      ? product.details.map((d) => ({ ...d }))
      : [{ label: "Fragrance family", value: "" }],
  );
  const [compareAt, setCompareAt] = useState(
    product?.compareAtPrice ? String(product.compareAtPrice / 100) : "",
  );
  const [stock, setStock] = useState(product ? String(product.stock) : "10");
  const [rating, setRating] = useState(product ? String(product.rating) : "5");
  const [reviewCount, setReviewCount] = useState(product ? String(product.reviewCount) : "0");
  const [featured, setFeatured] = useState(product?.featured ?? false);
  const [active, setActive] = useState(product?.active ?? true);

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const changeCategory = (next: Category) => {
    setCategory(next);
    if (!isEdit && variants.every((v) => !v.price.trim())) {
      setVariants(next === "perfumes" ? PERFUME_VARIANTS : JALLABIYA_VARIANTS);
      setDetails([
        {
          label: next === "perfumes" ? "Fragrance family" : "Fabric",
          value: "",
        },
      ]);
    }
  };

  const updateVariant = (index: number, patch: Partial<VariantRow>) => {
    setVariants((prev) => prev.map((v, i) => (i === index ? { ...v, ...patch } : v)));
  };

  const updateDetail = (index: number, patch: Partial<DetailRow>) => {
    setDetails((prev) => prev.map((d, i) => (i === index ? { ...d, ...patch } : d)));
  };

  const uploadFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError("");
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setError(data.error || "Image upload failed.");
      } else {
        setImage(data.url);
      }
    } catch {
      setError("Image upload failed. Check your connection and try again.");
    } finally {
      setUploading(false);
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (saving || uploading) return;
    setError("");
    if (name.trim().length < 2) {
      setError("Enter a product name.");
      return;
    }
    if (!image.trim()) {
      setError("Upload a product image or paste an image URL.");
      return;
    }
    const cleanVariants = variants.map((v) => ({
      label: v.label.trim(),
      price: Number(v.price),
    }));
    if (cleanVariants.length === 0) {
      setError("Add at least one option.");
      return;
    }
    for (const v of cleanVariants) {
      if (!v.label) {
        setError("Every option needs a name, such as “50 ml” or “M”.");
        return;
      }
      if (!Number.isFinite(v.price) || v.price <= 0) {
        setError(`Enter a valid price in pounds for “${v.label || "option"}”.`);
        return;
      }
    }
    const compareNumber = compareAt.trim() ? Number(compareAt) : null;
    if (compareNumber !== null && (!Number.isFinite(compareNumber) || compareNumber <= 0)) {
      setError("Compare-at price must be a positive number, or leave it blank.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        slug: slug.trim(),
        category,
        shortDescription: shortDescription.trim(),
        description: description.trim(),
        badge: badge.trim(),
        image: image.trim(),
        gallery: gallery
          .split(/\r?\n/)
          .map((g) => g.trim())
          .filter(Boolean),
        variants: cleanVariants.map((v) => ({
          label: v.label,
          price: Math.round(v.price * 100),
        })),
        details: details
          .map((d) => ({ label: d.label.trim(), value: d.value.trim() }))
          .filter((d) => d.label && d.value),
        compareAtPrice: compareNumber === null ? null : Math.round(compareNumber * 100),
        stock: Math.max(0, Math.floor(Number(stock) || 0)),
        rating: Math.min(5, Math.max(0, Number(rating) || 5)),
        reviewCount: Math.max(0, Math.floor(Number(reviewCount) || 0)),
        featured,
        active,
      };
      const res = await fetch(
        isEdit ? `/api/admin/products/${product!.id}` : "/api/admin/products",
        {
          method: isEdit ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Could not save the product.");
        setSaving(false);
        return;
      }
      router.push("/admin/products");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setSaving(false);
    }
  };

  return (
    <form className="product-form" onSubmit={submit} noValidate>
      {error && (
        <div className="notice notice--error admin-notice" role="alert">
          {error}
        </div>
      )}

      <div className="product-form-grid">
        <div className="product-form-main">
          <section className="admin-card form-card">
            <h3>Product information</h3>
            <div className="field-grid">
              <div className="field span-2">
                <label htmlFor="pf-name">Product name</label>
                <input
                  id="pf-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Velvet Rose Extrait"
                />
              </div>
              <div className="field">
                <label htmlFor="pf-category">Category</label>
                <select
                  id="pf-category"
                  value={category}
                  onChange={(e) => changeCategory(e.target.value as Category)}
                >
                  <option value="perfumes">Perfumes</option>
                  <option value="jallabiyas">Jallabiyas</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="pf-slug">URL slug (optional)</label>
                <input
                  id="pf-slug"
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="Generated from name if blank"
                />
              </div>
              <div className="field span-2">
                <label htmlFor="pf-short">Short description</label>
                <input
                  id="pf-short"
                  type="text"
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  placeholder="One line shown on product cards and search results"
                  maxLength={260}
                />
              </div>
              <div className="field span-2">
                <label htmlFor="pf-desc">Full description</label>
                <textarea
                  id="pf-desc"
                  rows={5}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Tell the story: ingredients, fabric, feel and occasion."
                />
              </div>
            </div>
          </section>

          <section className="admin-card form-card">
            <div className="admin-card-head">
              <div>
                <h3>Options &amp; pricing</h3>
                <p>
                  Add one row per size or volume. The lowest price is shown as
                  &ldquo;From&rdquo; in the store.
                </p>
              </div>
              <button
                type="button"
                className="btn-admin btn-admin--light btn-admin--sm"
                onClick={() => setVariants((prev) => [...prev, { label: "", price: "" }])}
              >
                <PlusIcon size={15} /> Add option
              </button>
            </div>

            <div className="variant-rows">
              {variants.map((v, i) => (
                <div className="variant-row" key={i}>
                  <div className="field">
                    <label htmlFor={`pf-variant-label-${i}`}>Option name</label>
                    <input
                      id={`pf-variant-label-${i}`}
                      type="text"
                      value={v.label}
                      onChange={(e) => updateVariant(i, { label: e.target.value })}
                      placeholder={category === "perfumes" ? "50 ml" : "M"}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor={`pf-variant-price-${i}`}>Price (£)</label>
                    <input
                      id={`pf-variant-price-${i}`}
                      type="number"
                      min="0"
                      step="0.01"
                      inputMode="decimal"
                      value={v.price}
                      onChange={(e) => updateVariant(i, { price: e.target.value })}
                      placeholder="0.00"
                    />
                  </div>
                  <button
                    type="button"
                    className="icon-btn-danger variant-remove"
                    onClick={() =>
                      setVariants((prev) =>
                        clampList(
                          prev.filter((_, idx) => idx !== i),
                          [{ label: "", price: "" }],
                        ),
                      )
                    }
                    disabled={variants.length <= 1}
                    aria-label="Remove option"
                  >
                    <TrashIcon size={16} />
                  </button>
                </div>
              ))}
            </div>

            <div className="field field--half">
              <label htmlFor="pf-compare">Compare-at price (£, optional)</label>
              <input
                id="pf-compare"
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                value={compareAt}
                onChange={(e) => setCompareAt(e.target.value)}
                placeholder="e.g. 195 — leave blank for no sale price"
              />
              <span className="field-help">Shown crossed out next to the price to highlight a saving.</span>
            </div>
          </section>

          <section className="admin-card form-card">
            <div className="admin-card-head">
              <div>
                <h3>Details &amp; notes</h3>
                <p>Shown in the product accordion — notes, fabric, fit, longevity, care.</p>
              </div>
              <button
                type="button"
                className="btn-admin btn-admin--light btn-admin--sm"
                onClick={() => setDetails((prev) => [...prev, { label: "", value: "" }])}
              >
                <PlusIcon size={15} /> Add detail
              </button>
            </div>
            <div className="detail-rows">
              {details.map((d, i) => (
                <div className="detail-row" key={i}>
                  <div className="field">
                    <label htmlFor={`pf-detail-label-${i}`}>Label</label>
                    <input
                      id={`pf-detail-label-${i}`}
                      type="text"
                      value={d.label}
                      onChange={(e) => updateDetail(i, { label: e.target.value })}
                      placeholder={category === "perfumes" ? "Top notes" : "Fabric"}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor={`pf-detail-value-${i}`}>Value</label>
                    <input
                      id={`pf-detail-value-${i}`}
                      type="text"
                      value={d.value}
                      onChange={(e) => updateDetail(i, { value: e.target.value })}
                      placeholder={category === "perfumes" ? "Saffron, rose, amber" : "Premium chiffon"}
                    />
                  </div>
                  <button
                    type="button"
                    className="icon-btn-danger variant-remove"
                    onClick={() => setDetails((prev) => prev.filter((_, idx) => idx !== i))}
                    aria-label="Remove detail"
                  >
                    <TrashIcon size={16} />
                  </button>
                </div>
              ))}
            </div>
          </section>

          <section className="admin-card form-card">
            <h3>Additional images</h3>
            <p className="field-help">
              Optional. Add one image path or URL per line. These appear as
              thumbnails on the product page (the main image stays first).
            </p>
            <div className="field">
              <label htmlFor="pf-gallery">Gallery image URLs</label>
              <textarea
                id="pf-gallery"
                rows={3}
                value={gallery}
                onChange={(e) => setGallery(e.target.value)}
                placeholder={"/uploads/product-example.jpg\n/images/lantern.jpg"}
              />
            </div>
          </section>
        </div>

        <aside className="product-form-side">
          <section className="admin-card form-card">
            <h3>Product image</h3>
            <div className="upload-box">
              {image ? (
                <img src={image} alt="Product preview" />
              ) : (
                <div className="upload-placeholder">
                  <BoxIcon size={30} />
                  <span>No image yet</span>
                </div>
              )}
            </div>
            <input
              id="product-image-file"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={uploadFile}
              hidden
            />
            <label
              htmlFor="product-image-file"
              className={`btn-admin btn-admin--light btn-admin--block upload-label ${uploading ? "is-disabled" : ""}`}
            >
              {uploading ? "Uploading image…" : image ? "Replace image" : "Upload image"}
            </label>
            <p className="field-help">JPG, PNG, WebP or AVIF · max 6 MB. Uploads are saved to the store.</p>
            <div className="field">
              <label htmlFor="pf-image-url">Or paste an image path / URL</label>
              <input
                id="pf-image-url"
                type="text"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="/images/oud-noir.png"
              />
            </div>
          </section>

          <section className="admin-card form-card">
            <h3>Visibility</h3>
            <label className="switch-row">
              <input
                type="checkbox"
                checked={active}
                onChange={(e) => setActive(e.target.checked)}
              />
              <span className="switch-ui" />
              <div>
                <strong>Visible in store</strong>
                <small>Customers can see and buy this piece.</small>
              </div>
            </label>
            <label className="switch-row">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
              />
              <span className="switch-ui" />
              <div>
                <strong>Featured</strong>
                <small>Show near the top of the home page and shop.</small>
              </div>
            </label>
          </section>

          <section className="admin-card form-card">
            <h3>Inventory &amp; social proof</h3>
            <div className="field-grid">
              <div className="field">
                <label htmlFor="pf-stock">Stock</label>
                <input
                  id="pf-stock"
                  type="number"
                  min="0"
                  step="1"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="pf-badge">Badge (optional)</label>
                <input
                  id="pf-badge"
                  type="text"
                  value={badge}
                  onChange={(e) => setBadge(e.target.value)}
                  placeholder="New, Bestseller…"
                  maxLength={30}
                />
              </div>
              <div className="field">
                <label htmlFor="pf-rating">Rating (0–5)</label>
                <input
                  id="pf-rating"
                  type="number"
                  min="0"
                  max="5"
                  step="0.1"
                  value={rating}
                  onChange={(e) => setRating(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="pf-reviews">Review count</label>
                <input
                  id="pf-reviews"
                  type="number"
                  min="0"
                  step="1"
                  value={reviewCount}
                  onChange={(e) => setReviewCount(e.target.value)}
                />
              </div>
            </div>
          </section>

          <div className="product-form-actions">
            <button
              type="submit"
              className="btn-admin btn-admin--gold btn-admin--block"
              disabled={saving || uploading}
            >
              {saving ? "Saving…" : isEdit ? "Save changes" : "Publish product"}
            </button>
            <Link href="/admin/products" className="btn-admin btn-admin--light btn-admin--block">
              Cancel
            </Link>
          </div>
        </aside>
      </div>
    </form>
  );
}
