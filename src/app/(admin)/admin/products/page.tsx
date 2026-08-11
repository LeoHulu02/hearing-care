import { ProductsAdminClient } from "@/components/products/products-admin-client";
import { createClient } from "@/lib/supabase/server";
import type { Product } from "@/lib/types/catalog";

export default async function AdminProductsPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("*")
    .order("updated_at", { ascending: false });

  const products = (data ?? []) as Product[];

  return (
    <div className="mx-auto max-w-[1100px]">
      <ProductsAdminClient products={products} />
    </div>
  );
}
