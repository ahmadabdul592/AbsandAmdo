"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Product } from "@/lib/types";
import { CATEGORY_LABEL, formatMoney } from "@/lib/utils";
import {
  CheckIcon,
  HeartIcon,
  LockIcon,
  MinusIcon,
  PlusIcon,
  ReturnIcon,
  ShieldIcon,
  TruckIcon,
} from "./icons";
import StarRating from "./StarRating";
import { useStore } from "./StoreProvider";

export default function ProductDetail({ product }: { product: Product }) {
  const router = useRouter();
  const { addItem, toggleWishlist, isWishlisted, hydrated, setCartOpen } = useStore();
  const [variantIndex, setVariantIndex] = useState(0);
  const [qty, setQty] = useState(1);
  const [mainImg, setMainImg] = useState(product.image);

  const images = [
    product.image,
    ...product.gallery.filter((g) => g && g !== product.image),
  ];
  const variant = product.variants[variantIndex] || product.variants[0];
  const soldOut = product.stock <= 0 || !variant;
  const wished = hydrated && isWishlisted(product.id);
  const compare =
    product.compareAtPrice && product.compareAtPrice > variant.price
      ? product.compareAtPrice
      : null;
  const maxQty = Math.min(10, Math.max(1, product.stock));
  const optionTitle = product.category === "perfumes" ? "Select volume" : "Select size";

  const buyNow = () => {
    if (soldOut) return;
    addItem(product, variant, qty);
    setCartOpen(false);
    router.push("/checkout");
  };

  return (
    <div className="product-detail">
      <div className="product-gallery">
        <div className="product-main-img">
          <img src={mainImg} alt={product.name} />
          {product.badge && <span className="product-badge">{product.badge}</span>}
        </div>
        {images.length > 1 && (
          <div className="product-thumbs">
            {images.map((img) => (
              <button
                key={img}
                type="button"
                className={`product-thumb ${mainImg === img ? "is-active" : ""}`}
                onClick={() => setMainImg(img)}
                aria-label={`View image of ${product.name}`}
              >
                <img src={img} alt="" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="product-info">
        <span className="product-card-cat">{CATEGORY_LABEL[product.category]}</span>
        <h1>{product.name}</h1>

        <div className="product-rating-row">
          <StarRating rating={product.rating} size={15} showValue count={product.reviewCount} />
          <span className={`stock-pill ${soldOut ? "stock-pill--out" : ""}`}>
            {soldOut
              ? "Sold out"
              : product.stock <= 5
                ? `Only ${product.stock} left`
                : "In stock"}
          </span>
        </div>

        <p className="product-short">{product.shortDescription}</p>

        <div className="product-price-row">
          <span className="product-price">{formatMoney(variant.price)}</span>
          {compare && (
            <>
              <span className="price-was">{formatMoney(compare)}</span>
              <span className="save-pill">Save {formatMoney(compare - variant.price)}</span>
            </>
          )}
        </div>
        <p className="product-tax">
          Tax included. Complimentary standard UK delivery on orders over £150.
        </p>

        <div className="product-option">
          <div className="product-option-head">
            <span>{optionTitle}</span>
            <span className="product-option-value">{variant.label}</span>
          </div>
          <div className="option-list">
            {product.variants.map((v, i) => (
              <button
                key={v.label}
                type="button"
                className={`option-btn ${i === variantIndex ? "is-active" : ""}`}
                onClick={() => setVariantIndex(i)}
                aria-pressed={i === variantIndex}
              >
                {v.label}
                {product.category === "perfumes" && (
                  <small>{formatMoney(v.price)}</small>
                )}
              </button>
            ))}
          </div>
          {product.category === "jallabiyas" && (
            <p className="product-option-note">
              Relaxed, true-to-size fit. Between sizes? We suggest sizing down.{" "}
              <a href="/info/sizing">View size guide</a>
            </p>
          )}
        </div>

        <div className="product-buy-row">
          <div className="qty">
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              disabled={soldOut}
            >
              <MinusIcon size={16} />
            </button>
            <span>{qty}</span>
            <button
              type="button"
              onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
              aria-label="Increase quantity"
              disabled={soldOut || qty >= maxQty}
            >
              <PlusIcon size={16} />
            </button>
          </div>
          <button
            type="button"
            className="btn btn--gold btn--lg product-add"
            disabled={soldOut}
            onClick={() => addItem(product, variant, qty)}
          >
            {soldOut ? (
              "Sold out"
            ) : (
              <>
                Add to bag <span>{formatMoney(variant.price * qty)}</span>
              </>
            )}
          </button>
          <button
            type="button"
            className={`product-wish product-wish--inline ${wished ? "is-active" : ""}`}
            aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
            aria-pressed={wished}
            onClick={() => toggleWishlist(product)}
          >
            <HeartIcon size={20} filled={wished} />
          </button>
        </div>
        {!soldOut && (
          <button type="button" className="btn btn--outline-dark btn--block product-buy-now" onClick={buyNow}>
            <LockIcon size={16} /> Buy it now
          </button>
        )}

        <ul className="product-perks">
          <li>
            <TruckIcon size={19} />
            <div>
              <strong>UK delivery</strong>
              <span>Free standard delivery over £150</span>
            </div>
          </li>
          <li>
            <ReturnIcon size={19} />
            <div>
              <strong>14-day returns</strong>
              <span>Unworn pieces, original packaging</span>
            </div>
          </li>
          <li>
            <ShieldIcon size={19} />
            <div>
              <strong>Secure payment</strong>
              <span>Encrypted checkout via Stripe</span>
            </div>
          </li>
        </ul>

        <div className="product-accordions">
          <details className="accordion" open>
            <summary>Description</summary>
            <div className="accordion-body">
              <p>{product.description}</p>
            </div>
          </details>
          <details className="accordion">
            <summary>Details &amp; notes</summary>
            <div className="accordion-body">
              <dl className="detail-list">
                {product.details.map((d) => (
                  <div key={d.label}>
                    <dt>{d.label}</dt>
                    <dd>{d.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </details>
          <details className="accordion">
            <summary>Delivery &amp; returns</summary>
            <div className="accordion-body">
              <ul className="tick-list">
                <li>
                  <CheckIcon size={15} /> Standard UK delivery: £4.95 (2–4 working days), free over £150.
                </li>
                <li>
                  <CheckIcon size={15} /> Express UK delivery: £9.95, next working day for orders before 2pm.
                </li>
                <li>
                  <CheckIcon size={15} /> Hand-wrapped in our signature gift packaging.
                </li>
                <li>
                  <CheckIcon size={15} /> 14-day returns on unworn items. Perfumes must have the cellophane seal unbroken.
                </li>
              </ul>
            </div>
          </details>
        </div>
      </div>
    </div>
  );
}
