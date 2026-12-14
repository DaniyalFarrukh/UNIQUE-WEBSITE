import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/guard";

export async function GET(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const statusFilter = searchParams.get("status") || "all";
  const q = (searchParams.get("q") || "").trim();

  let query = auth.admin
    .from("orders")
    .select(
      "id, order_number, guest_email, guest_phone, payment_method, payment_status, fulfilment_status, tracking_number, total, currency, status, created_at"
    )
    .order("created_at", { ascending: false })
    .limit(100);

  if (statusFilter === "unfulfilled") {
    query = query.eq("fulfilment_status", "unfulfilled").neq("status", "cancelled");
  } else if (statusFilter === "fulfilled") {
    query = query.eq("fulfilment_status", "fulfilled");
  } else if (statusFilter === "cancelled") {
    query = query.eq("status", "cancelled");
  } else if (statusFilter === "paid") {
    query = query.eq("payment_status", "paid");
  }

  if (q) {
    const clean = q.replace(/[%_]/g, "");
    query = query.or(`order_number.ilike.%${clean}%,guest_email.ilike.%${clean}%`);
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ orders: data ?? [] });
}
