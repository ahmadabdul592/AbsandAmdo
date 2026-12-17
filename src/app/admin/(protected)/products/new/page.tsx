import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeftIcon } from "@/components/icons";
import ProductForm from "@/components/admin/ProductForm";

export const metadata: Metadata = {
  title: "Add product | Admin",
};

export default function AdminNewProductPage() {
  return (
    <div className="admin-page">
      <Link href="/admin/products" className="admin-back">
        <ArrowLeftIcon size={15} /> Back to products
      </Link>
      <div className="admin-page-head">
        <div>
          <span className="admin-eyebrow">Catalogue</span>
          <h2>Add a new product</h2>
          <p>Upload a photo, set options and prices, then publish it to the store.</p>
        </div>
      </div>
      <ProductForm />
    </div>
  );
}
