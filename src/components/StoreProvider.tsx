"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Product, Variant } from "@/lib/types";

export interface CartItem {
  key: string;
  productId: number;
  slug: string;
  name: string;
  variant: string;
  price: number;
  image: string;
  quantity: number;
  stock: number;
}

export interface WishItem {
  productId: number;
  slug: string;
  name: string;
  image: string;
  price: number;
  variant: string;
  stock: number;
  category: string;
  variants: Variant[];
}

type ShopProduct = Pick<Product, "id" | "slug" | "name" | "image" | "stock">;

interface StoreContextValue {
  cart: CartItem[];
  wishlist: WishItem[];
  hydrated: boolean;
  cartCount: number;
  cartSubtotal: number;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addItem: (product: ShopProduct, variant: Variant, quantity?: number) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  toggleWishlist: (product: Product) => void;
  isWishlisted: (productId: number) => boolean;
  removeWishlist: (productId: number) => void;
  toast: string | null;
  notify: (message: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);
const CART_KEY = "amdo_cart_v1";
const WISH_KEY = "amdo_wishlist_v1";

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<WishItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      const rawCart = localStorage.getItem(CART_KEY);
      if (rawCart) {
        const parsed = JSON.parse(rawCart);
        if (Array.isArray(parsed)) setCart(parsed);
      }
      const rawWish = localStorage.getItem(WISH_KEY);
      if (rawWish) {
        const parsed = JSON.parse(rawWish);
        if (Array.isArray(parsed)) setWishlist(parsed);
      }
    } catch {
      // Ignore broken local data.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // Storage may be full or blocked.
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(WISH_KEY, JSON.stringify(wishlist));
    } catch {
      // Storage may be full or blocked.
    }
  }, [wishlist, hydrated]);

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const notify = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const addItem = useCallback(
    (product: ShopProduct, variant: Variant, quantity = 1) => {
      if (product.stock <= 0) {
        notify("This piece is currently sold out.");
        return;
      }
      const key = `${product.id}::${variant.label}`;
      const maxQty = Math.min(10, product.stock);
      setCart((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          return prev.map((i) =>
            i.key === key
              ? { ...i, quantity: Math.min(maxQty, i.quantity + quantity), stock: product.stock }
              : i,
          );
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            slug: product.slug,
            name: product.name,
            variant: variant.label,
            price: variant.price,
            image: product.image,
            quantity: Math.min(maxQty, quantity),
            stock: product.stock,
          },
        ];
      });
      setCartOpen(true);
    },
    [notify],
  );

  const updateQuantity = useCallback((key: string, quantity: number) => {
    setCart((prev) =>
      prev
        .map((i) =>
          i.key === key
            ? { ...i, quantity: Math.max(0, Math.min(10, i.stock, quantity)) }
            : i,
        )
        .filter((i) => i.quantity > 0),
    );
  }, []);

  const removeItem = useCallback((key: string) => {
    setCart((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleWishlist = useCallback(
    (product: Product) => {
      setWishlist((prev) => {
        if (prev.some((w) => w.productId === product.id)) {
          notify("Removed from your wishlist.");
          return prev.filter((w) => w.productId !== product.id);
        }
        notify("Saved to your wishlist.");
        const first = product.variants[0];
        return [
          ...prev,
          {
            productId: product.id,
            slug: product.slug,
            name: product.name,
            image: product.image,
            price: product.price,
            variant: first?.label || "",
            stock: product.stock,
            category: product.category,
            variants: product.variants,
          },
        ];
      });
    },
    [notify],
  );

  const isWishlisted = useCallback(
    (productId: number) => wishlist.some((w) => w.productId === productId),
    [wishlist],
  );

  const removeWishlist = useCallback((productId: number) => {
    setWishlist((prev) => prev.filter((w) => w.productId !== productId));
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, i) => sum + i.quantity, 0),
    [cart],
  );
  const cartSubtotal = useMemo(
    () => cart.reduce((sum, i) => sum + i.price * i.quantity, 0),
    [cart],
  );

  return (
    <StoreContext.Provider
      value={{
        cart,
        wishlist,
        hydrated,
        cartCount,
        cartSubtotal,
        cartOpen,
        setCartOpen,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        toggleWishlist,
        isWishlisted,
        removeWishlist,
        toast,
        notify,
      }}
    >
      {children}
      <div
        className={`toast ${toast ? "toast--show" : ""}`}
        role="status"
        aria-live="polite"
      >
        {toast}
      </div>
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
