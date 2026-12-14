"use client";

import React, { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { UnsavedSaveBar } from "@/components/admin/AdminControls";

interface ContentBlock {
  id: string;
  key: string;
  slug: string | null;
  seo_title: string | null;
  seo_description: string | null;
  is_published: boolean;
  content: Record<string, unknown>;
}

const FRIENDLY_NAMES: Record<string, string> = {
  announcement_bar: "Announcement bar",
  hero: "Home hero",
  home_sections: "Home sections & FAQs",
  menus: "Header & footer menus",
  page_about: "Page: About",
  page_contact: "Page: Contact",
  page_privacy: "Page: Privacy",
  page_terms: "Page: Terms",
  page_returns: "Page: Returns",
};

export default function AdminContentPage() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery<{ blocks: ContentBlock[] }>({
    queryKey: ["admin-content"],
    queryFn: async () => {
      const res = await fetch("/api/admin/content");
      return res.json();
    },
  });

  const [selectedKey, setSelectedKey] = useState("announcement_bar");
  const currentBlock = (data?.blocks ?? []).find((b) => b.key === selectedKey);

  const [slug, setSlug] = useState("");
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [isPublished, setIsPublished] = useState(true);
  const [jsonText, setJsonText] = useState("{}");
  const [err, setErr] = useState("");
  const [savedMsg, setSavedMsg] = useState("");

  useEffect(() => {
    if (!currentBlock) return;
    setSlug(currentBlock.slug || "");
    setSeoTitle(currentBlock.seo_title || "");
    setSeoDescription(currentBlock.seo_description || "");
    setIsPublished(currentBlock.is_published);
    setJsonText(JSON.stringify(currentBlock.content, null, 2));
    setErr("");
    setSavedMsg("");
  }, [currentBlock]);

  const dirty =
    Boolean(currentBlock) &&
    (slug !== (currentBlock!.slug || "") ||
      seoTitle !== (currentBlock!.seo_title || "") ||
      seoDescription !== (currentBlock!.seo_description || "") ||
      isPublished !== currentBlock!.is_published ||
      jsonText !== JSON.stringify(currentBlock!.content, null, 2));

  const saveMut = useMutation({
    mutationFn: async () => {
      setErr("");
      let parsedContent: Record<string, unknown>;
      try {
        parsedContent = JSON.parse(jsonText);
      } catch {
        throw new Error("Content JSON is invalid");
      }
      const res = await fetch("/api/admin/content", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          key: selectedKey,
          slug: slug.trim() || null,
          seo_title: seoTitle.trim() || null,
          seo_description: seoDescription.trim() || null,
          is_published: isPublished,
          content: parsedContent,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Save failed");
    },
    onSuccess: () => {
      setSavedMsg("Content saved.");
      queryClient.invalidateQueries({ queryKey: ["admin-content"] });
    },
    onError: (e) => setErr(e instanceof Error ? e.message : "Save error"),
  });

  if (isLoading) return <p className="text-sm text-[var(--text-muted)]">Loading CMS content...</p>;

  return (
    <div className="space-y-6">
      <UnsavedSaveBar
        dirty={dirty}
        saving={saveMut.isPending}
        onSave={() => saveMut.mutate()}
        onDiscard={() => {
          if (!currentBlock) return;
          setSlug(currentBlock.slug || "");
          setSeoTitle(currentBlock.seo_title || "");
          setSeoDescription(currentBlock.seo_description || "");
          setIsPublished(currentBlock.is_published);
          setJsonText(JSON.stringify(currentBlock.content, null, 2));
        }}
      />

      <div>
        <h1 className="text-2xl font-semibold text-[var(--admin-ink)]">Content & SEO pages</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Edit storefront sections, menus, announcement bar, and informational pages.
        </p>
      </div>

      {err && <p className="text-xs text-[#B91C1C]">{err}</p>}
      {savedMsg && <p className="text-xs font-medium text-[var(--color-brand)]">{savedMsg}</p>}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-1 rounded-xl border border-[var(--admin-border)] bg-[var(--bg-surface)] p-3 lg:col-span-4">
          {(data?.blocks ?? []).map((b) => (
            <button
              key={b.key}
              type="button"
              onClick={() => setSelectedKey(b.key)}
              className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm ${
                selectedKey === b.key
                  ? "bg-[var(--color-brand-soft-bg)] font-medium text-[var(--color-brand)]"
                  : "text-[var(--text-secondary)] hover:bg-[var(--admin-canvas)]"
              }`}
            >
              <span>{FRIENDLY_NAMES[b.key] || b.key}</span>
              <span className="text-[11px] text-[var(--text-muted)]">
                {b.is_published ? "Published" : "Draft"}
              </span>
            </button>
          ))}
        </div>

        <div className="space-y-4 rounded-xl border border-[var(--admin-border)] bg-[var(--bg-surface)] p-5 lg:col-span-8">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[var(--admin-ink)]">
              {FRIENDLY_NAMES[selectedKey] || selectedKey}
            </h2>
            <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
              />
              <span>Published</span>
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs text-[var(--text-secondary)]">
                Page slug (optional; changing creates 301 redirect)
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2 text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-secondary)]">SEO title</label>
              <input
                type="text"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-[var(--text-secondary)]">SEO description</label>
            <input
              type="text"
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs text-[var(--text-secondary)]">Content payload (JSON)</label>
            <textarea
              rows={14}
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2 font-mono text-xs"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
