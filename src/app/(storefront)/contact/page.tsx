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
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-10">
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
          {content.title || "Contact"}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
          {content.intro ||
            "Have a question about an order, product availability, or setup? Send us a message below."}
        </p>
        <p className="mt-2 text-xs text-[var(--text-muted)]">
          Support email: {config.supportEmail}
          {config.supportPhone ? ` · Phone: ${config.supportPhone}` : ""}
        </p>

        <ContactFormClient />
      </div>
    </div>
  );
}
