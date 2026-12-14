import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin/guard";
import { recordAdminAudit } from "@/lib/audit";

const moderateSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["pending", "approved", "rejected"]),
});

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { data, error } = await auth.admin
    .from("reviews")
    .select("*, products(title, slug), review_contacts(author_email)")
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ reviews: data ?? [] });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const payload = await request.json().catch(() => null);
  const parsed = moderateSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid review action" }, { status: 400 });
  }

  const { error } = await auth.admin
    .from("reviews")
    .update({ status: parsed.data.status })
    .eq("id", parsed.data.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await recordAdminAudit({
    actorUserId: auth.session.userId,
    action: "review.moderate",
    entityType: "reviews",
    entityId: parsed.data.id,
    diff: { status: parsed.data.status },
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing review id" }, { status: 400 });

  const { error } = await auth.admin.from("reviews").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await recordAdminAudit({
    actorUserId: auth.session.userId,
    action: "review.delete",
    entityType: "reviews",
    entityId: id,
  });

  return NextResponse.json({ ok: true });
}
