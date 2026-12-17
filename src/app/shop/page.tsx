import type { Metadata } from "next";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import ShopControls from "@/components/ShopControls";
import { ArrowRightIcon } from "@/components/icons";
import { getAllProducts } from "@/lib/db";

export const metadata: Metadata = {
  title: "Shop Luxury Perfumes & Jallabiyas",
  description:
    "Browse the full ABS & AMDO London collection of oud perfumes, rose elixirs and hand-embroidered jallabiyas.",
};

interface ShopSearchParams {
  category?: string;
  q?: string;
  sort?: string;
  price?: string;
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<ShopSearchParams>;
}) {
  const sp = await searchParams;
  const category =
    sp.category === "perfumes" || sp.category === "jallabiyas" ? sp.category : "";
  const q = (sp.q || "").trim().slice(0, 80);
  const sort = ["featured", "newest", "price-asc", "price-desc", "rating"].includes(
    sp.sort || "",
  )
    ? (sp.sort as string)
    : "featured";
  const price = ["all", "under100", "100-150", "over150"].includes(sp.price || "")
    ? (sp.price as string)
    : "all";

  let products = getAllProducts().filter((p) => p.active);

  if (category) products = products.filter((p) => p.category === category);
  if (q) {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    products = products.filter((p) => {
      const haystack = `${p.name} ${p.category} ${p.shortDescription} ${p.description} ${p.details
        .map((d) => `${d.label} ${d.value}`)
        .join(" ")}`.toLowerCase();
      return terms.every((t) => haystack.includes(t));
    });
  }
  if (price === "under100") products = products.filter((p) => p.price < 10000);
  if (price === "100-150")
    products = products.filter((p) => p.price >= 10000 && p.price <= 15000);
  if (price === "over150") products = products.filter((p) => p.price > 15000);

  if (sort === "price-asc") products.sort((a, b) => a.price - b.price);
  else if (sort === "price-desc") products.sort((a, b) => b.price - a.price);
  else if (sort === "rating") products.sort((a, b) => b.rating - a.rating);
  else if (sort === "newest")
    products.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );

  const heading = category
    ? category === "perfumes"
      ? "The Perfume Edit"
      : "The Jallabiya Edit"
    : q
      ? `Results for “${q}”`
      : "The Collection";

  const intro = category
    ? category === "perfumes"
      ? "High-concentration fragrances composed for depth, longevity and a trail that stays with you. Explore oud, rose, amber, musk and spice."
      : "Floor-length, hand-embellished jallabiyas in flowing chiffon, georgette, crepe and velvet. Made for Eid, weddings and evenings."
    : "Explore every ABS & AMDO creation — from precious extrait de parfum to hand-finished jallabiyas. Each piece is prepared and wrapped by hand in London.";

  const buildHref = (nextCategory: string) => {
    const params = new URLSearchParams();
    if (nextCategory) params.set("category", nextCategory);
    if (q) params.set("q", q);
    if (sort !== "featured") params.set("sort", sort);
    if (price !== "all") params.set("price", price);
    const qs = params.toString();
    return qs ? `/shop?${qs}` : "/shop";
  };

  const tabs = [
    { value: "", label: "All pieces" },
    { value: "perfumes", label: "Perfumes" },
    { value: "jallabiyas", label: "Jallabiyas" },
  ];

  return (
    <>
      <section className="page-hero page-hero--shop">
        <div className="container">
          <nav className="breadcrumb breadcrumb--light" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <span>Shop</span>
          </nav>
          <span className="eyebrow eyebrow--light">The ABS &amp; AMDO collection</span>
          <h1>{heading}</h1>
          <p>{intro}</p>
        </div>
      </section>

      <section className="section shop-section">
        <div className="container">
          <div className="shop-tabs-row">
            <div className="shop-tabs" role="tablist" aria-label="Categories">
              {tabs.map((tab) => (
                <Link
                  key={tab.value || "all"}
                  href={buildHref(tab.value)}
                  className={`shop-tab ${category === tab.value ? "is-active" : ""}`}
                  role="tab"
                  aria-selected={category === tab.value}
                >
                  {tab.label}
                </Link>
              ))}
            </div>
            <span className="shop-count">
              {products.length} {products.length === 1 ? "piece" : "pieces"}
            </span>
          </div>

          <ShopControls q={q} sort={sort} price={price} category={category} />

          {products.length === 0 ? (
            <div className="shop-empty">
              <span className="cart-empty-mark">A</span>
              <h2>No pieces match those filters</h2>
              <p>
                Try a different search, clear a filter, or browse the full
                collection.
              </p>
              <Link href="/shop" className="btn btn--gold">
                View all pieces <ArrowRightIcon size={16} />
              </Link>
            </div>
          ) : (
            <div className="product-grid product-grid--shop">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
