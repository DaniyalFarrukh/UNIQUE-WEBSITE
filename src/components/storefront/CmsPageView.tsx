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
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-10">
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
          {content.title || fallbackTitle}
        </h1>
        <div
          className="mt-6 space-y-4 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base"
          dangerouslySetInnerHTML={{ __html: content.body || fallbackBody }}
        />
      </div>
    </article>
  );
}
