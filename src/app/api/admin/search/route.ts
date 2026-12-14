import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/guard";

export async function GET(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim();
  if (q.length < 2) {
    return NextResponse.json({ orders: [], products: [], customers: [] });
  }

  const pattern = `%${q.replace(/[%_]/g, "")}%`;
  const [ordersRes, productsRes, customersRes] = await Promise.all([
    auth.admin
      .from("orders")
      .select("id, order_number, guest_email")
      .or(`order_number.ilike.${pattern},guest_email.ilike.${pattern}`)
      .limit(5),
    auth.admin
      .from("products")
      .select("id, title, slug")
      .or(`title.ilike.${pattern},slug.ilike.${pattern}`)
      .limit(5),
    auth.admin
      .from("customers")
      .select("id, full_name, email")
      .or(`full_name.ilike.${pattern},email.ilike.${pattern}`)
      .limit(5),
  ]);

  return NextResponse.json({
    orders: ordersRes.data ?? [],
    products: productsRes.data ?? [],
    customers: customersRes.data ?? [],
  });
}
