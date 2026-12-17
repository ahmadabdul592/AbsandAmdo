"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { SearchIcon } from "./icons";

export default function ShopControls({
  q,
  sort,
  price,
  category,
}: {
  q: string;
  sort: string;
  price: string;
  category: string;
}) {
  const router = useRouter();
  const [query, setQuery] = useState(q);

  const navigate = (overrides: Record<string, string>) => {
    const params = new URLSearchParams();
    const next = { q, sort, price, category, ...overrides };
    if (next.category) params.set("category", next.category);
    if (next.q) params.set("q", next.q);
    if (next.sort && next.sort !== "featured") params.set("sort", next.sort);
    if (next.price && next.price !== "all") params.set("price", next.price);
    const qs = params.toString();
    router.push(qs ? `/shop?${qs}` : "/shop");
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    navigate({ q: query.trim() });
  };

  return (
    <div className="shop-controls">
      <form className="shop-search" onSubmit={submit} role="search">
        <SearchIcon size={17} />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search the collection…"
          aria-label="Search the collection"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              navigate({ q: "" });
            }}
          >
            Clear
          </button>
        )}
      </form>
      <label className="shop-select">
        <span>Price</span>
        <select value={price} onChange={(e) => navigate({ price: e.target.value })}>
          <option value="all">All prices</option>
          <option value="under100">Under £100</option>
          <option value="100-150">£100 – £150</option>
          <option value="over150">Over £150</option>
        </select>
      </label>
      <label className="shop-select">
        <span>Sort by</span>
        <select value={sort} onChange={(e) => navigate({ sort: e.target.value })}>
          <option value="featured">Featured</option>
          <option value="newest">Newest</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
          <option value="rating">Top rated</option>
        </select>
      </label>
    </div>
  );
}
