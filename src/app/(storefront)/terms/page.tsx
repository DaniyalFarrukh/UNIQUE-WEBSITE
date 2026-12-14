import type { Metadata } from "next";
import { getPublishedPage } from "@/lib/storefront/queries";
import { CmsPageView } from "@/components/storefront/CmsPageView";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedPage("page_terms");
  return {
    title: page?.seo_title || "Terms of Service — Unique Scales",
    description: page?.seo_description || "Terms of service.",
    alternates: { canonical: "/terms" },
  };
}

export default function TermsPage() {
  return (
    <CmsPageView
      contentKey="page_terms"
      fallbackTitle="Terms of Service"
      fallbackBody="<p>All scales are consumer wellness devices. Not a medical device. Readings are estimates.</p>"
    />
  );
}
