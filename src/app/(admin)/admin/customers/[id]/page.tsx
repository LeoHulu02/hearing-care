import { redirect } from "next/navigation";

export default async function AdminEditCustomerPage() {
  redirect("/admin/customers");
}
