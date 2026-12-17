"use client";

import Link from "next/link";
import { ArrowRightIcon, HeartIcon } from "./icons";
import { useStore } from "./StoreProvider";
import { CATEGORY_LABEL, formatMoney } from "@/lib/utils";

export default function WishlistView() {
  const { wishlist, hydrated, addItem, removeWishlist } = useStore();

  return (
    <>
      <section className="page-hero page-hero--compact">
        <div className="container">
          <nav className="breadcrumb breadcrumb--light" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <span>Wishlist</span>
          </nav>
          <span className="eyebrow eyebrow--light">Saved for later</span>
          <h1>Your Wishlist</h1>
          <p>Your favourite pieces, kept in one place.</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {!hydrated ? (
            <div className="center-loader">
              <span className="spinner" />
            </div>
          ) : wishlist.length === 0 ? (
            <div className="shop-empty">
              <span className="cart-empty-mark">
                <HeartIcon size={26} />
              </span>
              <h2>Nothing saved yet</h2>
              <p>
                Tap the heart on any perfume or jallabiya to keep it here for
                later.
              </p>
              <Link href="/shop" className="btn btn--gold">
                Explore the collection <ArrowRightIcon size={16} />
              </Link>
            </div>
          ) : (
            <div className="wishlist-grid">
              {wishlist.map((item) => (
                <article className="wish-card" key={item.productId}>
                  <div className="wish-card-media">
                    <Link href={`/product/${item.slug}`}>
                      <img src={item.image} alt={item.name} />
                    </Link>
                    <button
                      type="button"
                      className="product-wish is-active"
                      aria-label={`Remove ${item.name} from wishlist`}
                      onClick={() => removeWishlist(item.productId)}
                    >
                      <HeartIcon size={18} filled />
                    </button>
                  </div>
                  <div className="wish-card-info">
                    <span className="product-card-cat">{CATEGORY_LABEL[item.category] || "ABS & AMDO"}</span>
                    <h3>
                      <Link href={`/product/${item.slug}`}>{item.name}</Link>
                    </h3>
                    <p className="wish-card-price">
                      {formatMoney(item.price)}
                      {item.stock <= 0 && <span className="stock-pill stock-pill--out">Sold out</span>}
                    </p>
                    <div className="wish-card-actions">
                      <button
                        type="button"
                        className="btn btn--gold btn--sm"
                        disabled={item.stock <= 0}
                        onClick={() => {
                          const variant = item.variants[0] || {
                            label: item.variant,
                            price: item.price,
                          };
                          addItem(
                            {
                              id: item.productId,
                              slug: item.slug,
                              name: item.name,
                              image: item.image,
                              stock: item.stock,
                            },
                            variant,
                            1,
                          );
                        }}
                      >
                        Add to bag
                      </button>
                      <Link href={`/product/${item.slug}`} className="link-arrow link-arrow--dark">
                        View piece
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
