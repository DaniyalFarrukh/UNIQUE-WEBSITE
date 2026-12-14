import type { MetadataRoute } from "next";
import { getPublicEnv } from "@/lib/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getPublicEnv().NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  const supabase = await createServerSupabaseClient();

  const [{ data: products }, { data: pages }] = await Promise.all([
    supabase
      .from("products")
      .select("slug, updated_at")
      .eq("status", "active")
      .order("sort_order", { ascending: true }),
    supabase
      .from("site_content")
      .select("slug, updated_at")
      .eq("is_published", true)
      .not("slug", "is", null),
  ]);

  const entries: MetadataRoute.Sitemap = [
    {
      url: `${siteUrl}/`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${siteUrl}/shop`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/compare`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.85,
    },
  ];

  for (const p of products ?? []) {
    entries.push({
      url: `${siteUrl}/products/${p.slug}`,
      lastModified: p.updated_at ? new Date(p.updated_at) : new Date(),
      changeFrequency: "weekly",
      priority: 0.85,
    });
  }

  for (const pg of pages ?? []) {
    if (!pg.slug) continue;
    entries.push({
      url: `${siteUrl}/${pg.slug}`,
      lastModified: pg.updated_at ? new Date(pg.updated_at) : new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    });
  }

  return entries;
}
