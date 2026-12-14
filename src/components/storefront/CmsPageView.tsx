import React from "react";
import { getPublishedPage } from "@/lib/storefront/queries";

export async function CmsPageView({
  contentKey,
  fallbackTitle,
  fallbackBody,
}: {
  contentKey: string;
  fallbackTitle: string;
  fallbackBody: string;
}) {
  const page = await getPublishedPage(contentKey);
  const content = (page?.content ?? {}) as { title?: string; body?: string };

  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-[12px] border border-[#E5E5E5] bg-[#FFFFFF] p-6 sm:p-10">
        <h1 className="text-[32px] font-normal tracking-[-0.02em] text-[#0F0F0F]">
          {content.title || fallbackTitle}
        </h1>
        <div
          className="mt-6 space-y-4 text-[15px] leading-relaxed text-[#0F0F0F]/75"
          dangerouslySetInnerHTML={{ __html: content.body || fallbackBody }}
        />
      </div>
    </article>
  );
}
