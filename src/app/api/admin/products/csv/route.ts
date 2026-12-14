import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/guard";
import {
  parseShopifyCsv,
  serializeProductsToShopifyCsv,
} from "@/lib/admin/shopify-csv";
import { recordAdminAudit } from "@/lib/audit";

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { data: products, error } = await auth.admin
    .from("products")
    .select("*, product_variants(*), product_media(*)")
    .order("sort_order", { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  const csv = serializeProductsToShopifyCsv(products ?? []);
  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="calibre-products-shopify.csv"',
    },
  });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  let csvText = "";
  const contentType = request.headers.get("content-type") || "";
  if (contentType.includes("multipart/form-data")) {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "CSV file is required" }, { status: 400 });
    }
    csvText = await file.text();
  } else {
    const body = await request.json().catch(() => null);
    csvText = typeof body?.csv === "string" ? body.csv : "";
  }

  if (!csvText.trim()) {
    return NextResponse.json({ error: "CSV content is empty" }, { status: 400 });
  }

  try {
    const rows = parseShopifyCsv(csvText);
    const byHandle = new Map<string, typeof rows>();
    for (const row of rows) {
      const list = byHandle.get(row.handle) ?? [];
      list.push(row);
      byHandle.set(row.handle, list);
    }

    let importedProducts = 0;
    for (const [handle, group] of byHandle.entries()) {
      const head = group[0];
      const { data: existing } = await auth.admin
        .from("products")
        .select("id")
        .eq("slug", handle)
        .maybeSingle();

      let productId = existing?.id;
      if (!productId) {
        const { data: created, error } = await auth.admin
          .from("products")
          .insert({
            slug: handle,
            title: head.title,
            category: head.type,
            status: head.published ? "active" : "draft",
            description_html: head.bodyHtml,
            tags: head.tags,
            seo_title: head.seoTitle,
            seo_description: head.seoDescription,
          })
          .select("id")
          .single();
        if (error || !created) continue;
        productId = created.id;
      } else {
        await auth.admin
          .from("products")
          .update({
            title: head.title,
            category: head.type,
            status: head.published ? "active" : "draft",
            description_html: head.bodyHtml,
            tags: head.tags,
            seo_title: head.seoTitle,
            seo_description: head.seoDescription,
          })
          .eq("id", productId);
      }

      for (let idx = 0; idx < group.length; idx++) {
        const r = group[idx];
        await auth.admin.from("product_variants").upsert(
          {
            product_id: productId,
            title: r.optionValue || "Default Title",
            sku: r.sku,
            barcode: r.barcode,
            price: r.price,
            compare_at_price: r.compareAtPrice,
            cost: r.cost,
            stock_quantity: r.inventoryQty,
            is_default: idx === 0,
            sort_order: idx + 1,
          },
          { onConflict: "sku" }
        );
      }

      if (head.imageSrc) {
        const { data: existingMedia } = await auth.admin
          .from("product_media")
          .select("id")
          .eq("product_id", productId)
          .limit(1);
        if (!existingMedia || existingMedia.length === 0) {
          await auth.admin.from("product_media").insert({
            product_id: productId,
            media_type: "image",
            url: head.imageSrc,
            alt_text: head.imageAlt,
            is_placeholder: false,
            sort_order: 1,
          });
        }
      }

      importedProducts++;
    }

    await recordAdminAudit({
      actorUserId: auth.session.userId,
      action: "product.csv_import",
      entityType: "products",
      entityId: "csv",
      diff: { importedProducts, totalRows: rows.length },
    });

    return NextResponse.json({ importedProducts, totalRows: rows.length });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "CSV import failed" },
      { status: 400 }
    );
  }
}
