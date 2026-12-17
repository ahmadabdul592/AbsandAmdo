import type { Metadata } from "next";
import WishlistView from "@/components/WishlistView";

export const metadata: Metadata = {
  title: "Your Wishlist",
  description: "Saved perfumes and jallabiyas from ABS & AMDO London.",
};

export default function WishlistPage() {
  return <WishlistView />;
}
