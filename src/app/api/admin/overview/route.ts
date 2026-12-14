import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/guard";

export async function GET(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const rangeParam = searchParams.get("range") || "30d";
  const days = rangeParam === "7d" ? 7 : rangeParam === "90d" ? 90 : 30;
  const since = new Date(Date.now() - days * 86_400_000).toISOString();

  const [ordersRes, recentRes, lowStockRes, itemsRes, settingsRes] = await Promise.all([
    auth.admin
      .from("orders")
      .select("id, total, status, payment_status, payment_method, fulfilment_status, created_at")
      .gte("created_at", since)
      .order("created_at", { ascending: true }),
    auth.admin
      .from("orders")
      .select("id, order_number, guest_email, total, currency, payment_status, fulfilment_status, created_at")
      .order("created_at", { ascending: false })
      .limit(8),
    auth.admin
      .from("product_variants")
      .select("id, title, sku, stock_quantity, low_stock_threshold, track_inventory, products(id, title)")
      .eq("track_inventory", true),
    auth.admin
      .from("order_items")
      .select("title_snapshot, sku_snapshot, quantity, line_total, orders!inner(created_at, status)")
      .gte("orders.created_at", since),
    auth.admin.from("store_settings").select("currency").eq("id", 1).maybeSingle(),
  ]);

  const orders = ordersRes.data ?? [];
  const activeOrders = orders.filter((o) => o.status !== "cancelled");
  const totalSales = activeOrders.reduce((s, o) => s + Number(o.total || 0), 0);
  const orderCount = activeOrders.length;
  const averageOrderValue = orderCount > 0 ? Math.round(totalSales / orderCount) : 0;

  // Daily chart aggregation
  const byDay = new Map<string, number>();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86_400_000).toISOString().slice(0, 10);
    byDay.set(d, 0);
  }
  for (const ord of activeOrders) {
    const day = ord.created_at.slice(0, 10);
    if (byDay.has(day)) {
      byDay.set(day, (byDay.get(day) ?? 0) + Number(ord.total || 0));
    }
  }
  const chart = Array.from(byDay.entries()).map(([date, sales]) => ({ date, sales }));

  // Low stock
  const lowStock = (lowStockRes.data ?? []).filter(
    (v) => v.stock_quantity <= v.low_stock_threshold
  );

  // Top products
  const topMap = new Map<string, { title: string; sku: string; units: number; revenue: number }>();
  for (const row of itemsRes.data ?? []) {
    const ord = Array.isArray(row.orders) ? row.orders[0] : row.orders;
    if (ord?.status === "cancelled") continue;
    const key = row.sku_snapshot;
    const prev = topMap.get(key) ?? {
      title: row.title_snapshot,
      sku: row.sku_snapshot,
      units: 0,
      revenue: 0,
    };
    prev.units += Number(row.quantity || 0);
    prev.revenue += Number(row.line_total || 0);
    topMap.set(key, prev);
  }
  const topProducts = Array.from(topMap.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 10);

  return NextResponse.json({
    currency: settingsRes.data?.currency || "PKR",
    range: `${days}d`,
    kpis: {
      totalSales,
      orderCount,
      averageOrderValue,
      lowStockCount: lowStock.length,
    },
    chart,
    lowStock,
    recentOrders: recentRes.data ?? [],
    topProducts,
  });
}
