import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/guard";
import { recordAdminAudit } from "@/lib/audit";
import { productPayloadSchema } from "@/lib/admin/schemas";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const [{ data: product, error }, { data: collections }] = await Promise.all([
    auth.admin
      .from("products")
      .select("*, product_variants(*), product_media(*)")
      .eq("id", id)
      .maybeSingle(),
    auth.admin.from("collections").select("id, title, slug").order("sort_order"),
  ]);

  if (error || !product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  product.product_variants = [...(product.product_variants ?? [])].sort(
    (a, b) => a.sort_order - b.sort_order
  );
  product.product_media = [...(product.product_media ?? [])].sort(
    (a, b) => a.sort_order - b.sort_order
  );

  return NextResponse.json({ product, collections: collections ?? [] });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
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

  const { data: existing } = await auth.admin
    .from("products")
    .select("id, slug")
    .eq("id", id)
    .maybeSingle();
  if (!existing) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const d = parsed.data;

  // Create 301 redirect automatically when slug changes
  if (existing.slug !== d.slug) {
    await auth.admin.from("url_redirects").upsert(
      {
        source_path: `/products/${existing.slug}`,
        target_path: `/products/${d.slug}`,
        status_code: 301,
      },
      { onConflict: "source_path" }
    );
  }

  const { error: updateErr } = await auth.admin
    .from("products")
    .update({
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
    .eq("id", id);

  if (updateErr) {
    return NextResponse.json({ error: updateErr.message }, { status: 400 });
  }

  // Sync variants cleanly (update existing, insert new, delete removed)
  const { data: currentVariants } = await auth.admin
    .from("product_variants")
    .select("id")
    .eq("product_id", id);

  const keptVariantIds = new Set(
    d.variants.map((v) => v.id).filter(Boolean) as string[]
  );
  const toDeleteIds = (currentVariants ?? [])
    .map((v) => v.id)
    .filter((vid) => !keptVariantIds.has(vid));
  if (toDeleteIds.length > 0) {
    await auth.admin.from("product_variants").delete().in("id", toDeleteIds);
  }

  for (let idx = 0; idx < d.variants.length; idx++) {
    const v = d.variants[idx];
    const row = {
      product_id: id,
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
    };
    if (v.id) {
      await auth.admin.from("product_variants").update(row).eq("id", v.id);
    } else {
      await auth.admin.from("product_variants").insert(row);
    }
  }

  // Replace media order cleanly
  await auth.admin.from("product_media").delete().eq("product_id", id);
  if (d.media.length > 0) {
    await auth.admin.from("product_media").insert(
      d.media.map((m, idx) => ({
        product_id: id,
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
    action: "product.update",
    entityType: "products",
    entityId: id,
    diff: { slugChanged: existing.slug !== d.slug, status: d.status },
  });

  return NextResponse.json({ ok: true });
}

// Duplicate product
export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const { data: src } = await auth.admin
    .from("products")
    .select("*, product_variants(*), product_media(*)")
    .eq("id", id)
    .maybeSingle();

  if (!src) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const suffix = Date.now().toString(36).slice(-4);
  const { data: copy, error } = await auth.admin
    .from("products")
    .insert({
      slug: `${src.slug}-copy-${suffix}`,
      title: `${src.title} (Copy)`,
      subtitle: src.subtitle,
      category: src.category,
      status: "draft",
      story_template: src.story_template,
      description_html: src.description_html,
      highlights: src.highlights,
      metrics_tabs: src.metrics_tabs,
      specifications: src.specifications,
      box_contents: src.box_contents,
      setup_guide: src.setup_guide,
      faqs: src.faqs,
      tags: src.tags,
      seo_title: src.seo_title,
      seo_description: src.seo_description,
      collection_id: src.collection_id,
    })
    .select("id")
    .single();

  if (error || !copy) {
    return NextResponse.json({ error: error?.message || "Duplicate failed" }, { status: 400 });
  }

  const variants = (src.product_variants ?? []) as Array<{
    title: string;
    sku: string;
    barcode: string | null;
    price: number;
    compare_at_price: number | null;
    cost: number | null;
    stock_quantity: number;
    low_stock_threshold: number;
    track_inventory: boolean;
    is_default: boolean;
    sort_order: number;
  }>;

  if (variants.length > 0) {
    await auth.admin.from("product_variants").insert(
      variants.map((v, idx) => ({
        product_id: copy.id,
        title: v.title,
        sku: `${v.sku}-COPY-${suffix}-${idx + 1}`,
        barcode: v.barcode,
        price: v.price,
        compare_at_price: v.compare_at_price,
        cost: v.cost,
        stock_quantity: v.stock_quantity,
        low_stock_threshold: v.low_stock_threshold,
        track_inventory: v.track_inventory,
        is_default: v.is_default,
        sort_order: v.sort_order,
      }))
    );
  }

  const media = (src.product_media ?? []) as Array<{
    media_type: string;
    url: string;
    alt_text: string;
    is_placeholder: boolean;
    sort_order: number;
  }>;
  if (media.length > 0) {
    await auth.admin.from("product_media").insert(
      media.map((m) => ({
        product_id: copy.id,
        media_type: m.media_type,
        url: m.url,
        alt_text: m.alt_text,
        is_placeholder: m.is_placeholder,
        sort_order: m.sort_order,
      }))
    );
  }

  await recordAdminAudit({
    actorUserId: auth.session.userId,
    action: "product.duplicate",
    entityType: "products",
    entityId: copy.id,
    diff: { sourceId: id },
  });

  return NextResponse.json({ id: copy.id }, { status: 201 });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const { error } = await auth.admin.from("products").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await recordAdminAudit({
    actorUserId: auth.session.userId,
    action: "product.delete",
    entityType: "products",
    entityId: id,
  });

  return NextResponse.json({ ok: true });
}
