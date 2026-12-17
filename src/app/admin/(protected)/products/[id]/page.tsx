import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "@/components/icons";
import ProductForm from "@/components/admin/ProductForm";
import { getProductById } from "@/lib/db";

export const metadata: Metadata = {
  title: "Edit product | Admin",
};

export default async function AdminEditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const productId = Number(id);
  const product = Number.isFinite(productId) ? getProductById(productId, true) : null;
  if (!product) notFound();

  return (
    <div className="admin-page">
      <Link href="/admin/products" className="admin-back">
        <ArrowLeftIcon size={15} /> Back to products
      </Link>
      <div className="admin-page-head">
        <div>
          <span className="admin-eyebrow">Catalogue</span>
          <h2>Edit product</h2>
          <p>
            Editing <strong>{product.name}</strong>. Changes appear in the store
            as soon as you save.
          </p>
        </div>
        <Link href={`/product/${product.slug}`} target="_blank" className="btn-admin btn-admin--light">
          View in store
        </Link>
      </div>
      <ProductForm product={product} />
    </div>
  );
}
