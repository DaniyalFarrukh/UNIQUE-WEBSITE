import type { Metadata } from "next";
import { getPublishedPage } from "@/lib/storefront/queries";
import { CmsPageView } from "@/components/storefront/CmsPageView";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedPage("page_returns");
  return {
    title: page?.seo_title || "Returns & Warranty — Unique Scales",
    description: page?.seo_description || "Returns and warranty information.",
    alternates: { canonical: "/returns" },
  };
}

export default function ReturnsPage() {
  return (
    <CmsPageView
      contentKey="page_returns"
      fallbackTitle="Returns & Warranty"
      fallbackBody="<p>Return window and warranty terms are managed in store settings.</p>"
    />
  );
}
