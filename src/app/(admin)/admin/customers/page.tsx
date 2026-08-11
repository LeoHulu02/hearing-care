import { CustomersAdminClient } from "@/components/customers/customers-admin-client";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

export default async function AdminCustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; until?: string }>;
}) {
  const { from, until } = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from("profiles")
    .select("*")
    .eq("role", "customer")
    .order("created_at", { ascending: false });

  if (from) query = query.gte("created_at", `${from}T00:00:00`);
  if (until) query = query.lte("created_at", `${until}T23:59:59`);

  const { data } = await query;
  const customers = (data ?? []) as Profile[];

  return (
    <div className="mx-auto max-w-[1100px]">
      <CustomersAdminClient customers={customers} from={from} until={until} />
    </div>
  );
}
