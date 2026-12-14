import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/guard";

export async function GET(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim();

  let query = auth.admin
    .from("customers")
    .select("id, email, full_name, phone, created_at, orders(id, total, status)")
    .order("created_at", { ascending: false })
    .limit(100);

  if (q) {
    const clean = q.replace(/[%_]/g, "");
    query = query.or(`email.ilike.%${clean}%,full_name.ilike.%${clean}%`);
  }

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  const customers = (data ?? []).map((c) => {
    const validOrders = (c.orders ?? []).filter((o) => o.status !== "cancelled");
    return {
      id: c.id,
      email: c.email,
      full_name: c.full_name,
      phone: c.phone,
      created_at: c.created_at,
      order_count: validOrders.length,
      total_spent: validOrders.reduce((sum, o) => sum + Number(o.total || 0), 0),
    };
  });

  return NextResponse.json({ customers });
}
