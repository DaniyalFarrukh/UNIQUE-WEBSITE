import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin/guard";
import { recordAdminAudit } from "@/lib/audit";

const discountSchema = z.object({
  code: z
    .string()
    .trim()
    .min(2)
    .max(40)
    .transform((s) => s.toUpperCase()),
  type: z.enum(["percentage", "fixed", "free_shipping"]),
  value: z.number().min(0),
  min_order_amount: z.number().min(0).default(0),
  usage_limit: z.number().int().min(1).nullable().optional(),
  starts_at: z.string().nullable().optional(),
  ends_at: z.string().nullable().optional(),
  is_active: z.boolean().default(true),
});

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { data, error } = await auth.admin
    .from("discounts")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ discounts: data ?? [] });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const payload = await request.json().catch(() => null);
  const parsed = discountSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid discount" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const { data, error } = await auth.admin
    .from("discounts")
    .insert({
      code: d.code,
      type: d.type,
      value: d.type === "free_shipping" ? 0 : d.value,
      min_order_amount: d.min_order_amount,
      usage_limit: d.usage_limit ?? null,
      starts_at: d.starts_at || null,
      ends_at: d.ends_at || null,
      is_active: d.is_active,
    })
    .select("id")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: error?.message || "Failed to create discount" }, { status: 400 });
  }

  await recordAdminAudit({
    actorUserId: auth.session.userId,
    action: "discount.create",
    entityType: "discounts",
    entityId: data.id,
    diff: { code: d.code },
  });

  return NextResponse.json({ id: data.id }, { status: 201 });
}
