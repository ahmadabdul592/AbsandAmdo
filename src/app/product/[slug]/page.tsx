import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import ProductDetail from "@/components/ProductDetail";
import StarRating from "@/components/StarRating";
import { getProductBySlug, getAllProducts } from "@/lib/db";
import type { Category } from "@/lib/types";
import { CATEGORY_LABEL } from "@/lib/utils";

interface Review {
  name: string;
  location: string;
  title: string;
  body: string;
  daysAgo: number;
}

const REVIEWS: Record<Category, Review[]> = {
  perfumes: [
    {
      name: "Aisha R.",
      location: "London",
      title: "Compliments every single time",
      body: "The quality is on another level. It smells expensive without being overpowering, and I can still smell it on my scarf the next morning. Packaged beautifully too.",
      daysAgo: 6,
    },
    {
      name: "Daniel M.",
      location: "Edinburgh",
      title: "My new signature",
      body: "I wanted something rich but not old-fashioned. This is smooth, warm and modern. The 50 ml is the perfect size to try — I will be ordering the 100 ml next.",
      daysAgo: 18,
    },
    {
      name: "Sara K.",
      location: "Birmingham",
      title: "A gift that felt truly special",
      body: "Bought this for my husband and the unboxing felt like a proper luxury experience. Fast delivery and the concierge chat helped me choose.",
      daysAgo: 31,
    },
  ],
  jallabiyas: [
    {
      name: "Zainab A.",
      location: "Leeds",
      title: "Even more beautiful in person",
      body: "The embroidery is so detailed and the fabric falls beautifully. I ordered my usual size and the fit was perfect. I received so many compliments at our Eid gathering.",
      daysAgo: 4,
    },
    {
      name: "Fatima N.",
      location: "Manchester",
      title: "Perfect for a wedding",
      body: "Lightweight, elegant and not at all see-through. The chat team helped me choose between two sizes and they were spot on. It arrived in two days.",
      daysAgo: 15,
    },
    {
      name: "Nadia H.",
      location: "Slough",
      title: "Lovely quality and wrapping",
      body: "You can tell real care went into the finishing. I was worried about ordering clothing online, but the size guide was accurate and the returns info was reassuring.",
      daysAgo: 27,
    },
  ],
};

function timeAgo(days: number): string {
  if (days < 7) return `${days} days ago`;
  const weeks = Math.round(days / 7);
  return `${weeks} ${weeks === 1 ? "week" : "weeks"} ago`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) return { title: "Piece not found" };
  return {
    title: product.name,
    description: product.shortDescription,
    openGraph: {
      title: product.name,
      description: product.shortDescription,
      images: [product.image],
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const related = getAllProducts()
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);
  const reviews = REVIEWS[product.category];
  const categoryHref = `/shop?category=${product.category}`;

  return (
    <>
      <div className="product-page">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <Link href="/shop">Shop</Link>
            <span>/</span>
            <Link href={categoryHref}>{CATEGORY_LABEL[product.category]}</Link>
            <span>/</span>
            <span className="breadcrumb-current">{product.name}</span>
          </nav>

          <ProductDetail key={product.id} product={product} />
        </div>
      </div>

      <section className="section reviews-section">
        <div className="container">
          <div className="reviews-head">
            <div>
              <span className="eyebrow">Client reviews</span>
              <h2>
                What our clients <em>say</em>
              </h2>
            </div>
            <div className="reviews-score">
              <strong>{product.rating.toFixed(1)}</strong>
              <div>
                <StarRating rating={product.rating} size={16} />
                <span>Based on {product.reviewCount} verified reviews</span>
              </div>
            </div>
          </div>
          <div className="reviews-grid">
            {reviews.map((r) => (
              <article className="review-card" key={r.name}>
                <div className="review-top">
                  <StarRating rating={5} size={14} />
                  <span className="review-verified">Verified buyer</span>
                </div>
                <h3>{r.title}</h3>
                <p>“{r.body}”</p>
                <footer>
                  <strong>{r.name}</strong>
                  <span>
                    {r.location} · {timeAgo(r.daysAgo)}
                  </span>
                </footer>
              </article>
            ))}
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section section--cream">
          <div className="container">
            <div className="section-head section-head--split">
              <div>
                <span className="eyebrow">You may also love</span>
                <h2>
                  Complete the <em>ritual</em>
                </h2>
              </div>
              <Link href={categoryHref} className="link-arrow link-arrow--dark">
                View all {CATEGORY_LABEL[product.category].toLowerCase()}
              </Link>
            </div>
            <div className="product-grid product-grid--4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
