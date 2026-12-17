import Link from "next/link";
import NewsletterForm from "@/components/NewsletterForm";
import ProductCard from "@/components/ProductCard";
import StarRating from "@/components/StarRating";
import {
  ArrowRightIcon,
  ReturnIcon,
  ShieldIcon,
  SparkleIcon,
  TruckIcon,
} from "@/components/icons";
import { getAllProducts, getCategories } from "@/lib/db";

const TESTIMONIALS = [
  {
    quote:
      "Oud Noir Royale is the most complimented fragrance I have ever worn. Rich, smooth and it lasts all day.",
    name: "Aisha R.",
    city: "London",
    product: "Oud Noir Royale",
  },
  {
    quote:
      "My Noir Empress jallabiya arrived beautifully wrapped. The embroidery is even more stunning in person.",
    name: "Zainab A.",
    city: "Leeds",
    product: "Noir Empress Embellished Jallabiya",
  },
  {
    quote:
      "Ordered a gift for my wife on Thursday, it arrived Saturday. The concierge chat helped me choose the scent.",
    name: "Omar S.",
    city: "Manchester",
    product: "Amber Oud Intense",
  },
];

export default function HomePage() {
  const products = getAllProducts();
  const categories = getCategories();
  const perfumeCount = categories.find((c) => c.slug === "perfumes")?.count ?? 5;
  const jallabiyaCount =
    categories.find((c) => c.slug === "jallabiyas")?.count ?? 5;

  const featuredPerfumes = [
    ...products.filter((p) => p.category === "perfumes" && p.featured),
    ...products.filter((p) => p.category === "perfumes" && !p.featured),
  ].slice(0, 4);
  const featuredJallabiyas = [
    ...products.filter((p) => p.category === "jallabiyas" && p.featured),
    ...products.filter((p) => p.category === "jallabiyas" && !p.featured),
  ].slice(0, 4);

  return (
    <>
      <section className="hero">
        <img
          src="/images/hero.png"
          alt="An amber perfume bottle beside ivory and black embroidered fabric in warm golden light"
          className="hero-bg"
        />
        <div className="hero-overlay" />
        <div className="container-wide hero-inner">
          <div className="hero-content">
            <span className="eyebrow eyebrow--light">
              The House of ABS &amp; AMDO · London
            </span>
            <h1>
              Eastern opulence.
              <br />
              <em>London elegance.</em>
            </h1>
            <p className="hero-copy">
              Rare oud, luminous florals and hand-finished jallabiyas. Created
              in small batches for moments that linger long after you leave.
            </p>
            <div className="hero-cta">
              <Link href="/shop?category=perfumes" className="btn btn--gold btn--lg">
                Shop perfumes <ArrowRightIcon size={17} />
              </Link>
              <Link
                href="/shop?category=jallabiyas"
                className="btn btn--outline-light btn--lg"
              >
                Explore jallabiyas
              </Link>
            </div>
            <div className="hero-proof">
              <StarRating rating={5} size={14} />
              <span>4.9 from 600+ happy clients across the UK</span>
            </div>
          </div>
        </div>
        <div className="hero-corner">
          <span>Est. London</span>
          <i />
          <span>Small-batch luxury</span>
        </div>
      </section>

      <section className="trust-strip" aria-label="Our promises">
        <div className="container-wide trust-grid">
          <div className="trust-item">
            <TruckIcon size={26} />
            <div>
              <strong>Complimentary UK delivery</strong>
              <span>On all orders over £150</span>
            </div>
          </div>
          <div className="trust-item">
            <ReturnIcon size={26} />
            <div>
              <strong>14-day returns</strong>
              <span>Easy, considered exchanges</span>
            </div>
          </div>
          <div className="trust-item">
            <ShieldIcon size={26} />
            <div>
              <strong>Secure checkout</strong>
              <span>Encrypted by Stripe</span>
            </div>
          </div>
          <div className="trust-item">
            <SparkleIcon size={26} />
            <div>
              <strong>Personal styling</strong>
              <span>Concierge advice, six days a week</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section category-section">
        <div className="container">
          <div className="section-head section-head--split">
            <div>
              <span className="eyebrow">Curated for you</span>
              <h2>
                Two worlds. <em>One signature.</em>
              </h2>
            </div>
            <p className="section-lead">
              Begin with a scent that feels like you, or a jallabiya made to be
              remembered. Both are crafted with the same obsession for detail.
            </p>
          </div>

          <div className="category-grid">
            <Link href="/shop?category=perfumes" className="category-card">
              <img src="/images/rose-damascena.png" alt="Rose Damascena Elixir perfume" />
              <div className="category-shade" />
              <div className="category-copy">
                <span className="eyebrow eyebrow--light">
                  {String(perfumeCount).padStart(2, "0")} Fragrances
                </span>
                <h3>The Perfume Edit</h3>
                <p>Extrait and eau de parfum, composed for longevity and presence.</p>
                <span className="link-arrow">
                  Discover perfumes <ArrowRightIcon size={16} />
                </span>
              </div>
            </Link>
            <Link href="/shop?category=jallabiyas" className="category-card">
              <img
                src="/images/jallabiya-rose.jpg"
                alt="Model wearing the Rose Dawn Embroidered Jallabiya"
                className="category-img-pos"
              />
              <div className="category-shade" />
              <div className="category-copy">
                <span className="eyebrow eyebrow--light">
                  {String(jallabiyaCount).padStart(2, "0")} Designs
                </span>
                <h3>The Jallabiya Edit</h3>
                <p>Hand-embellished silhouettes for Eid, weddings and evenings.</p>
                <span className="link-arrow">
                  Discover jallabiyas <ArrowRightIcon size={16} />
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      <section className="section section--cream">
        <div className="container">
          <div className="section-head section-head--split">
            <div>
              <span className="eyebrow">Signature scents</span>
              <h2>
                The <em>Perfume</em> Edit
              </h2>
            </div>
            <Link href="/shop?category=perfumes" className="link-arrow link-arrow--dark">
              View all perfumes <ArrowRightIcon size={16} />
            </Link>
          </div>
          <div className="product-grid product-grid--4">
            {featuredPerfumes.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          <div className="scent-finder">
            <div>
              <SparkleIcon size={18} />
              <p>
                <strong>Not sure which scent is yours?</strong> Tell our
                concierge what you usually love and get a personal
                recommendation in seconds.
              </p>
            </div>
            <Link href="/info/contact" className="link-arrow link-arrow--dark">
              Ask the concierge <ArrowRightIcon size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section className="story-band">
        <div className="container story-grid">
          <div className="story-visual">
            <div className="story-frame">
              <img
                src="/images/lantern.jpg"
                alt="Close-up of pearl-embroidered ivory fabric held beside a lantern"
              />
            </div>
            <div className="story-badge">
              <span className="story-badge-num">100%</span>
              <span>hand-finished detail</span>
            </div>
          </div>
          <div className="story-copy">
            <span className="eyebrow eyebrow--light">The ABS &amp; AMDO way</span>
            <h2>
              Crafted slowly.
              <br />
              <em>Worn forever.</em>
            </h2>
            <p>
              We believe luxury lives in the details you feel rather than the
              labels you show. That means high concentrations of precious oils,
              fabrics chosen for the way they move, and embroidery finished by
              hand — never rushed.
            </p>
            <ul className="story-points">
              <li>
                <span>01</span>
                <div>
                  <strong>Rare, considered ingredients</strong>
                  <p>Cambodian oud, Damask rose, saffron and pearl-detailed textiles.</p>
                </div>
              </li>
              <li>
                <span>02</span>
                <div>
                  <strong>Small-batch, hand-finished</strong>
                  <p>Every bottle and garment is checked and wrapped in our London studio.</p>
                </div>
              </li>
              <li>
                <span>03</span>
                <div>
                  <strong>Personal, human service</strong>
                  <p>Instant answers from our assistant and real stylists when you want them.</p>
                </div>
              </li>
            </ul>
            <Link href="/info/about" className="btn btn--outline-light">
              Read our story <ArrowRightIcon size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head section-head--split">
            <div>
              <span className="eyebrow">Occasion dressing</span>
              <h2>
                The <em>Jallabiya</em> Edit
              </h2>
            </div>
            <Link href="/shop?category=jallabiyas" className="link-arrow link-arrow--dark">
              View all jallabiyas <ArrowRightIcon size={16} />
            </Link>
          </div>
          <div className="product-grid product-grid--4">
            {featuredJallabiyas.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section className="section quotes-section">
        <div className="container">
          <div className="section-head section-head--center">
            <span className="eyebrow">Client diaries</span>
            <h2>
              Loved in London. <em>Worn everywhere.</em>
            </h2>
          </div>
          <div className="quotes-grid">
            {TESTIMONIALS.map((t) => (
              <figure className="quote-card" key={t.name}>
                <StarRating rating={5} size={15} />
                <blockquote>“{t.quote}”</blockquote>
                <figcaption>
                  <strong>{t.name}</strong>
                  <span>
                    {t.city} · {t.product}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="newsletter-band">
        <div className="container newsletter-inner">
          <div>
            <span className="eyebrow eyebrow--light">Private access</span>
            <h2>
              Join the <em>inner circle.</em>
            </h2>
            <p>
              Early access to new arrivals, private previews and 10% off your
              first order with code <strong>WELCOME10</strong>.
            </p>
          </div>
          <div className="newsletter-band-form">
            <NewsletterForm variant="dark" />
            <p className="newsletter-fine">
              By subscribing you agree to our privacy policy. Unsubscribe at any time.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
