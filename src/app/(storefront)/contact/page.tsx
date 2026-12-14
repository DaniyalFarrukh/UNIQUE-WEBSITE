import type { Metadata } from "next";
import { getPublishedPage, getPublicStoreConfig } from "@/lib/storefront/queries";
import { ContactFormClient } from "@/components/storefront/ContactFormClient";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedPage("page_contact");
  return {
    title: page?.seo_title || "Contact — Unique Scales",
    description: page?.seo_description || "Contact Unique Scales support.",
    alternates: { canonical: "/contact" },
  };
}

export default async function ContactPage() {
  const [page, config] = await Promise.all([
    getPublishedPage("page_contact"),
    getPublicStoreConfig(),
  ]);
  const content = (page?.content ?? {}) as { title?: string; intro?: string };

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-[12px] border border-[#E5E5E5] bg-[#FFFFFF] p-6 sm:p-10">
        <p className="text-[11.5px] font-medium uppercase tracking-[0.13em] text-[#0F0F0F]/55">
          Support
        </p>
        <h1 className="mt-2 text-[32px] font-normal tracking-[-0.02em] text-[#0F0F0F]">
          {content.title || "Contact"}
        </h1>
        <p className="mt-2 text-[14.5px] leading-relaxed text-[#0F0F0F]/70">
          {content.intro ||
            "Have a question about an order, product availability, or setup? Send us a message below."}
        </p>
        <p className="mt-2 text-[12.5px] text-[#0F0F0F]/55">
          Support email: {config.supportEmail}
          {config.supportPhone ? ` · Phone: ${config.supportPhone}` : ""}
        </p>

        <ContactFormClient />
      </div>
    </div>
  );
}
