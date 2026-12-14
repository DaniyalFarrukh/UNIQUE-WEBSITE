import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin/guard";
import { recordAdminAudit } from "@/lib/audit";

const patchDiscountSchema = z.object({
  is_active: z.boolean().optional(),
  usage_limit: z.number().int().min(1).nullable().optional(),
  value: z.number().min(0).optional(),
  min_order_amount: z.number().min(0).optional(),
  starts_at: z.string().nullable().optional(),
  ends_at: z.string().nullable().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const payload = await request.json().catch(() => null);
  const parsed = patchDiscountSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update" }, { status: 400 });
  }

  const { error } = await auth.admin
    .from("discounts")
    .update(parsed.data)
    .eq("id", id);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await recordAdminAudit({
    actorUserId: auth.session.userId,
    action: "discount.update",
    entityType: "discounts",
    entityId: id,
    diff: parsed.data,
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const { error } = await auth.admin.from("discounts").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await recordAdminAudit({
    actorUserId: auth.session.userId,
    action: "discount.delete",
    entityType: "discounts",
    entityId: id,
  });

  return NextResponse.json({ ok: true });
}
