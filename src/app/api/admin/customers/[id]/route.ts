import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin/guard";
import { recordAdminAudit } from "@/lib/audit";

const patchCustomerSchema = z.object({
  full_name: z.string().trim().min(1).max(120),
  phone: z.string().trim().max(40).default(""),
  notes: z.string().trim().max(2000).default(""),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const [{ data: customer, error }, { data: orders }] = await Promise.all([
    auth.admin.from("customers").select("*").eq("id", id).maybeSingle(),
    auth.admin
      .from("orders")
      .select("id, order_number, payment_status, fulfilment_status, total, currency, created_at")
      .eq("customer_id", id)
      .order("created_at", { ascending: false }),
  ]);

  if (error || !customer) {
    return NextResponse.json({ error: "Customer not found" }, { status: 404 });
  }

  return NextResponse.json({ customer, orders: orders ?? [] });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const payload = await request.json().catch(() => null);
  const parsed = patchCustomerSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid customer data" },
      { status: 400 }
    );
  }

  const { error } = await auth.admin
    .from("customers")
    .update({
      full_name: parsed.data.full_name,
      phone: parsed.data.phone,
      notes: parsed.data.notes,
    })
    .eq("id", id);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await recordAdminAudit({
    actorUserId: auth.session.userId,
    action: "customer.update",
    entityType: "customers",
    entityId: id,
  });

  return NextResponse.json({ ok: true });
}
