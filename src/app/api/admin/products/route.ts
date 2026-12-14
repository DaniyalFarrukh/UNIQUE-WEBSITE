import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin/guard";
import { recordAdminAudit } from "@/lib/audit";
import { productPayloadSchema } from "@/lib/admin/schemas";

const bulkEditSchema = z.object({
  updates: z
    .array(
      z.object({
        productId: z.string().uuid(),
        status: z.enum(["draft", "active", "archived"]).optional(),
        variantId: z.string().uuid().optional(),
        price: z.number().min(0).optional(),
        compare_at_price: z.number().min(0).nullable().optional(),
        stock_quantity: z.number().int().min(0).optional(),
      })
    )
    .min(1),
});

export async function GET(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") || "all";

  let query = auth.admin
    .from("products")
    .select("*, product_variants(*), product_media(*), collections(id, title)")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (status !== "all") {
    query = query.eq("status", status);
  }

  const [{ data: products, error }, { data: collections }] = await Promise.all([
    query,
    auth.admin.from("collections").select("id, title, slug").order("sort_order"),
  ]);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  return NextResponse.json({
    products: products ?? [],
    collections: collections ?? [],
  });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const parsed = productPayloadSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid product data" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const { data: product, error } = await auth.admin
    .from("products")
    .insert({
      slug: d.slug,
      title: d.title,
      subtitle: d.subtitle,
      category: d.category,
      status: d.status,
      story_template: d.story_template,
      description_html: d.description_html,
      highlights: d.highlights,
      metrics_tabs: d.metrics_tabs,
      specifications: d.specifications,
      box_contents: d.box_contents,
      setup_guide: d.setup_guide,
      faqs: d.faqs,
      tags: d.tags,
      seo_title: d.seo_title || null,
      seo_description: d.seo_description || null,
      collection_id: d.collection_id || null,
    })
    .select("id")
    .single();

  if (error || !product) {
    return NextResponse.json(
      { error: error?.message || "Failed to create product" },
      { status: 400 }
    );
  }

  await auth.admin.from("product_variants").insert(
    d.variants.map((v, idx) => ({
      product_id: product.id,
      title: v.title,
      sku: v.sku,
      barcode: v.barcode || null,
      price: v.price,
      compare_at_price: v.compare_at_price ?? null,
      cost: v.cost ?? null,
      stock_quantity: v.stock_quantity,
      low_stock_threshold: v.low_stock_threshold,
      track_inventory: v.track_inventory,
      is_default: idx === 0 ? true : v.is_default,
      sort_order: idx + 1,
    }))
  );

  if (d.media.length > 0) {
    await auth.admin.from("product_media").insert(
      d.media.map((m, idx) => ({
        product_id: product.id,
        media_type: m.media_type,
        url: m.url,
        alt_text: m.alt_text,
        is_placeholder: m.is_placeholder,
        sort_order: idx + 1,
      }))
    );
  }

  await recordAdminAudit({
    actorUserId: auth.session.userId,
    action: "product.create",
    entityType: "products",
    entityId: product.id,
    diff: { slug: d.slug, title: d.title },
  });

  return NextResponse.json({ id: product.id }, { status: 201 });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const parsed = bulkEditSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid bulk update" },
      { status: 400 }
    );
  }

  for (const row of parsed.data.updates) {
    if (row.status) {
      await auth.admin
        .from("products")
        .update({ status: row.status })
        .eq("id", row.productId);
    }
    if (row.variantId) {
      const vPatch: Record<string, unknown> = {};
      if (row.price !== undefined) vPatch.price = row.price;
      if (row.compare_at_price !== undefined)
        vPatch.compare_at_price = row.compare_at_price;
      if (row.stock_quantity !== undefined)
        vPatch.stock_quantity = row.stock_quantity;
      if (Object.keys(vPatch).length > 0) {
        await auth.admin
          .from("product_variants")
          .update(vPatch)
          .eq("id", row.variantId);
      }
    }
  }

  await recordAdminAudit({
    actorUserId: auth.session.userId,
    action: "product.bulk_edit",
    entityType: "products",
    entityId: "bulk",
    diff: { count: parsed.data.updates.length },
  });

  return NextResponse.json({ ok: true });
}
