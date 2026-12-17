"use client";

import Link from "next/link";
import type { Product } from "@/lib/types";
import { CATEGORY_LABEL, formatMoney } from "@/lib/utils";
import { HeartIcon } from "./icons";
import StarRating from "./StarRating";
import { useStore } from "./StoreProvider";

export default function ProductCard({ product }: { product: Product }) {
  const { addItem, toggleWishlist, isWishlisted, hydrated } = useStore();
  const soldOut = product.stock <= 0;
  const wished = hydrated && isWishlisted(product.id);
  const compare =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? product.compareAtPrice
      : null;
  const hoverImage = product.gallery.find((g) => g !== product.image);

  return (
    <article className="product-card">
      <div className="product-card-media">
        <Link
          href={`/product/${product.slug}`}
          className="product-card-imglink"
          aria-label={product.name}
        >
          <img
            src={product.image}
            alt={product.name}
            className="product-card-img"
            loading="lazy"
          />
          {hoverImage && (
            <img
              src={hoverImage}
              alt=""
              aria-hidden="true"
              className="product-card-img product-card-img--alt"
              loading="lazy"
            />
          )}
        </Link>

        {product.badge && <span className="product-badge">{product.badge}</span>}
        {soldOut && <span className="product-badge product-badge--sold">Sold out</span>}

        <button
          type="button"
          className={`product-wish ${wished ? "is-active" : ""}`}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={wished}
          onClick={() => toggleWishlist(product)}
        >
          <HeartIcon size={18} filled={wished} />
        </button>

        <button
          type="button"
          className="product-quick-add"
          disabled={soldOut}
          onClick={() => addItem(product, product.variants[0], 1)}
        >
          {soldOut ? "Sold out" : "Add to bag"}
        </button>
      </div>

      <div className="product-card-info">
        <span className="product-card-cat">{CATEGORY_LABEL[product.category]}</span>
        <h3 className="product-card-title">
          <Link href={`/product/${product.slug}`}>{product.name}</Link>
        </h3>
        <div className="product-card-rating">
          <StarRating rating={product.rating} />
          <span>({product.reviewCount})</span>
        </div>
        <div className="product-card-price">
          <span className="price-now">
            {product.variants.length > 1 ? "From " : ""}
            {formatMoney(product.price)}
          </span>
          {compare && <span className="price-was">{formatMoney(compare)}</span>}
        </div>
      </div>
    </article>
  );
}
