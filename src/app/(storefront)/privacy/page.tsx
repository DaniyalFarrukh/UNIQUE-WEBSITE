import type { Metadata } from "next";
import { getPublishedPage } from "@/lib/storefront/queries";
import { CmsPageView } from "@/components/storefront/CmsPageView";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedPage("page_privacy");
  return {
    title: page?.seo_title || "Privacy Policy — Unique Scales",
    description: page?.seo_description || "Privacy policy.",
    alternates: { canonical: "/privacy" },
  };
}

export default function PrivacyPage() {
  return (
    <CmsPageView
      contentKey="page_privacy"
      fallbackTitle="Privacy Policy"
      fallbackBody="<p>We collect only the information needed to process and deliver your order.</p>"
    />
  );
}
