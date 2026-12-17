"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  BagIcon,
  CloseIcon,
  HeartIcon,
  MenuIcon,
  SearchIcon,
  UserIcon,
} from "./icons";
import Logo from "./Logo";
import { useStore } from "./StoreProvider";

const LINKS = [
  { label: "Perfumes", href: "/shop?category=perfumes" },
  { label: "Jallabiyas", href: "/shop?category=jallabiyas" },
  { label: "Shop All", href: "/shop" },
  { label: "Our Story", href: "/info/about" },
];

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { cartCount, wishlist, hydrated, setCartOpen } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const searchInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInput.current?.focus(), 60);
    }
  }, [searchOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSearchOpen(false);
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const submitSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    setSearchOpen(false);
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
  };

  return (
    <header className="site-header">
      <div className="announce">
        <div className="container-wide announce-inner">
          <span>Complimentary UK delivery on orders over £150</span>
          <span className="announce-mid">Hand-finished in small batches</span>
          <span>
            First order? Use <strong>WELCOME10</strong>
          </span>
        </div>
      </div>

      <div className="nav-bar container-wide">
        <button
          className="icon-btn nav-burger"
          aria-label="Open menu"
          onClick={() => setMenuOpen(true)}
        >
          <MenuIcon size={22} />
        </button>

        <nav className="desktop-nav" aria-label="Main navigation">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="nav-link">
              {link.label}
            </Link>
          ))}
        </nav>

        <Link href="/" className="header-logo" aria-label="ABS & AMDO London home">
          <Logo />
        </Link>

        <div className="nav-actions">
          <button
            className="icon-btn nav-action-search"
            aria-label="Search"
            onClick={() => setSearchOpen(true)}
          >
            <SearchIcon size={20} />
          </button>
          <Link
            href="/track"
            className="icon-btn nav-action-track"
            aria-label="Track your order"
          >
            <UserIcon size={20} />
          </Link>
          <Link href="/wishlist" className="icon-btn wishlist-link" aria-label="Wishlist">
            <HeartIcon size={20} />
            {hydrated && wishlist.length > 0 && (
              <span className="icon-count">{wishlist.length}</span>
            )}
          </Link>
          <button
            className="icon-btn bag-link"
            aria-label={`Open shopping bag (${hydrated ? cartCount : 0} items)`}
            onClick={() => setCartOpen(true)}
          >
            <BagIcon size={21} />
            {hydrated && cartCount > 0 && (
              <span className="icon-count">{cartCount}</span>
            )}
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="search-overlay" role="dialog" aria-modal="true" aria-label="Search">
          <button
            className="search-backdrop"
            aria-label="Close search"
            onClick={() => setSearchOpen(false)}
          />
          <div className="search-panel">
            <div className="container search-panel-inner">
              <form onSubmit={submitSearch} className="search-form">
                <SearchIcon size={22} />
                <input
                  ref={searchInput}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search perfumes, jallabiyas, notes…"
                  aria-label="Search products"
                />
                <button type="button" className="icon-btn" onClick={() => setSearchOpen(false)} aria-label="Close search">
                  <CloseIcon size={22} />
                </button>
              </form>
              <div className="search-suggestions">
                <span>Popular:</span>
                <button type="button" onClick={() => { setQuery("Oud"); searchInput.current?.focus(); }}>Oud</button>
                <button type="button" onClick={() => { setQuery("Rose"); searchInput.current?.focus(); }}>Rose</button>
                <button type="button" onClick={() => { setQuery("Velvet"); searchInput.current?.focus(); }}>Velvet</button>
                <button type="button" onClick={() => { setQuery("Eid"); searchInput.current?.focus(); }}>Eid</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {menuOpen && (
        <div className="mobile-menu" role="dialog" aria-modal="true" aria-label="Menu">
          <button
            className="drawer-backdrop"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
          />
          <aside className="mobile-menu-panel">
            <div className="mobile-menu-top">
              <Logo compact />
              <button className="icon-btn" onClick={() => setMenuOpen(false)} aria-label="Close menu">
                <CloseIcon size={22} />
              </button>
            </div>
            <nav className="mobile-nav" aria-label="Mobile navigation">
              <Link href="/shop?category=perfumes" className="mobile-nav-link">
                <span>Perfumes</span>
                <span className="mobile-nav-num">01</span>
              </Link>
              <Link href="/shop?category=jallabiyas" className="mobile-nav-link">
                <span>Jallabiyas</span>
                <span className="mobile-nav-num">02</span>
              </Link>
              <Link href="/shop" className="mobile-nav-link">
                <span>Shop All</span>
                <span className="mobile-nav-num">03</span>
              </Link>
              <Link href="/info/about" className="mobile-nav-link">
                <span>Our Story</span>
                <span className="mobile-nav-num">04</span>
              </Link>
              <Link href="/info/faq" className="mobile-nav-link">
                <span>Help &amp; FAQ</span>
                <span className="mobile-nav-num">05</span>
              </Link>
            </nav>
            <div className="mobile-menu-foot">
              <Link href="/track" className="btn btn--dark btn--block">
                Track your order
              </Link>
              <p>Concierge: Mon–Sat, 9:00–18:00 GMT</p>
            </div>
          </aside>
        </div>
      )}
    </header>
  );
}
