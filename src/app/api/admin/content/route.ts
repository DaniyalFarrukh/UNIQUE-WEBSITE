import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin/guard";
import { recordAdminAudit } from "@/lib/audit";

const updateContentSchema = z.object({
  key: z.string().trim().min(1),
  slug: z.string().trim().nullable().optional(),
  seo_title: z.string().trim().nullable().optional(),
  seo_description: z.string().trim().nullable().optional(),
  is_published: z.boolean().default(true),
  content: z.record(z.unknown()),
});

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { data, error } = await auth.admin
    .from("site_content")
    .select("*")
    .order("key");

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ blocks: data ?? [] });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const payload = await request.json().catch(() => null);
  const parsed = updateContentSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid content block" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const { data: existing } = await auth.admin
    .from("site_content")
    .select("slug")
    .eq("key", d.key)
    .maybeSingle();

  if (existing?.slug && d.slug && existing.slug !== d.slug) {
    await auth.admin.from("url_redirects").upsert(
      {
        source_path: `/${existing.slug}`,
        target_path: `/${d.slug}`,
        status_code: 301,
      },
      { onConflict: "source_path" }
    );
  }

  const { error } = await auth.admin.from("site_content").upsert(
    {
      key: d.key,
      slug: d.slug || null,
      seo_title: d.seo_title || null,
      seo_description: d.seo_description || null,
      is_published: d.is_published,
      content: d.content,
      updated_by: auth.session.userId,
    },
    { onConflict: "key" }
  );

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await recordAdminAudit({
    actorUserId: auth.session.userId,
    action: "content.update",
    entityType: "site_content",
    entityId: d.key,
  });

  return NextResponse.json({ ok: true });
}
