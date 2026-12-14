import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublicEnv } from "@/lib/env";
import {
  getProductBySlug,
  getPublicStoreConfig,
} from "@/lib/storefront/queries";
import { ProductDetailClient } from "@/components/storefront/ProductDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { product } = await getProductBySlug(slug);

  if (!product) {
    return {
      title: "Product not found — Unique Scales",
      robots: { index: false, follow: false },
    };
  }

  const title = product.seo_title || `${product.title} — Unique Scales`;
  const description = product.seo_description || product.subtitle;
  const primaryImage = product.product_media[0]?.url;

  return {
    title,
    description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      title,
      description,
      type: "website",
      images: primaryImage ? [{ url: primaryImage, alt: product.product_media[0]?.alt_text }] : [],
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ product, reviews, related }, config] = await Promise.all([
    getProductBySlug(slug),
    getPublicStoreConfig(),
  ]);

  if (!product) {
    notFound();
  }

  const siteUrl = getPublicEnv().NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  const defaultVariant =
    product.product_variants.find((v) => v.is_default) ?? product.product_variants[0];
  const inStock =
    !defaultVariant?.track_inventory || (defaultVariant?.stock_quantity ?? 0) > 0;

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.seo_description || product.subtitle,
    sku: defaultVariant?.sku,
    image: product.product_media.map((m) => `${siteUrl}${m.url.startsWith("/") ? m.url : `/${m.url}`}`),
    offers: defaultVariant
      ? {
          "@type": "Offer",
          url: `${siteUrl}/products/${product.slug}`,
          priceCurrency: config.currency,
          price: Number(defaultVariant.price),
          availability: inStock
            ? "https://schema.org/InStock"
            : "https://schema.org/OutOfStock",
        }
      : undefined,
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
      { "@type": "ListItem", position: 2, name: "Shop", item: `${siteUrl}/shop` },
      {
        "@type": "ListItem",
        position: 3,
        name: product.title,
        item: `${siteUrl}/products/${product.slug}`,
      },
    ],
  };

  const faqJsonLd =
    product.faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: product.faqs.map((faq) => ({
            "@type": "Question",
            name: faq.q,
            acceptedAnswer: { "@type": "Answer", text: faq.a },
          })),
        }
      : null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      )}

      <ProductDetailClient
        product={product}
        reviews={reviews}
        related={related}
        currency={config.currency}
      />
    </>
  );
}
