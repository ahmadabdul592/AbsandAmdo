"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  BoxIcon,
  EditIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
} from "@/components/icons";
import type { Product } from "@/lib/types";
import { CATEGORY_LABEL, formatMoney } from "@/lib/utils";

export default function ProductsTable({ products }: { products: Product[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const filtered = products.filter((p) => {
    const matchesQuery = `${p.name} ${p.slug}`
      .toLowerCase()
      .includes(query.trim().toLowerCase());
    const matchesCategory = category === "all" || p.category === category;
    return matchesQuery && matchesCategory;
  });

  const toggleActive = async (product: Product) => {
    setBusyId(product.id);
    setError("");
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !product.active }),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Could not update the product.");
      } else {
        router.refresh();
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (product: Product) => {
    const ok = window.confirm(
      `Delete “${product.name}” permanently?\n\nPast orders keep their record of this item. This cannot be undone.`,
    );
    if (!ok) return;
    setBusyId(product.id);
    setError("");
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Could not delete the product.");
      } else {
        router.refresh();
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <div>
          <span className="admin-eyebrow">Catalogue</span>
          <h2>Products</h2>
          <p>{products.length} pieces in the collection. Add, edit, hide or remove items.</p>
        </div>
        <Link href="/admin/products/new" className="btn-admin btn-admin--gold">
          <PlusIcon size={17} /> Add product
        </Link>
      </div>

      {error && (
        <div className="notice notice--error admin-notice" role="alert">
          {error}
        </div>
      )}

      <section className="admin-card">
        <div className="admin-toolbar">
          <div className="admin-search">
            <SearchIcon size={17} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by product name or slug…"
              aria-label="Search products"
            />
          </div>
          <div className="admin-filter-tabs">
            {[
              { value: "all", label: "All" },
              { value: "perfumes", label: "Perfumes" },
              { value: "jallabiyas", label: "Jallabiyas" },
            ].map((tab) => (
              <button
                key={tab.value}
                type="button"
                className={category === tab.value ? "is-active" : ""}
                onClick={() => setCategory(tab.value)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="admin-empty">
            <BoxIcon />
            <p>No products match those filters.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="admin-table admin-table--products">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Visible</th>
                  <th className="align-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p.id} className={!p.active ? "row-inactive" : ""}>
                    <td>
                      <div className="product-cell">
                        <img src={p.image} alt="" className="admin-thumb" />
                        <div>
                          <strong>{p.name}</strong>
                          <span>
                            {p.badge ? `${p.badge} · ` : ""}
                            {p.featured ? "Featured · " : ""}
                            {p.variants.length} {p.variants.length === 1 ? "option" : "options"}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`cat-tag cat-tag--${p.category}`}>
                        {CATEGORY_LABEL[p.category]}
                      </span>
                    </td>
                    <td>
                      <strong>{formatMoney(p.price)}</strong>
                      {p.variants.length > 1 && <small className="cell-sub">from</small>}
                    </td>
                    <td>
                      <span
                        className={`stock-tag ${
                          p.stock === 0
                            ? "stock-tag--red"
                            : p.stock <= 10
                              ? "stock-tag--amber"
                              : "stock-tag--green"
                        }`}
                      >
                        {p.stock === 0 ? "Sold out" : `${p.stock} in stock`}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className={`admin-toggle ${p.active ? "is-on" : ""}`}
                        role="switch"
                        aria-checked={p.active}
                        aria-label={`${p.active ? "Hide" : "Show"} ${p.name}`}
                        onClick={() => toggleActive(p)}
                        disabled={busyId === p.id}
                      >
                        <span />
                      </button>
                    </td>
                    <td>
                      <div className="row-actions">
                        <Link
                          href={`/admin/products/${p.id}`}
                          className="btn-admin btn-admin--light btn-admin--sm"
                        >
                          <EditIcon size={15} /> Edit
                        </Link>
                        <button
                          type="button"
                          className="icon-btn-danger"
                          onClick={() => remove(p)}
                          disabled={busyId === p.id}
                          aria-label={`Delete ${p.name}`}
                        >
                          <TrashIcon size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
