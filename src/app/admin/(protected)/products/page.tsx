import type { Metadata } from "next";
import ProductsTable from "@/components/admin/ProductsTable";
import { getAllProducts } from "@/lib/db";

export const metadata: Metadata = {
  title: "Products | Admin",
};

export default function AdminProductsPage() {
  const products = getAllProducts(true);
  return <ProductsTable products={products} />;
}
