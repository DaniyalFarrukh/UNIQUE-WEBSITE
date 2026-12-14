"use client";

import React from "react";

export function UnsavedSaveBar({
  dirty,
  saving,
  onSave,
  onDiscard,
  label = "Unsaved changes",
}: {
  dirty: boolean;
  saving: boolean;
  onSave: () => void;
  onDiscard?: () => void;
  label?: string;
}) {
  if (!dirty) return null;

  return (
    <div
      role="region"
      aria-label="Unsaved changes"
      className="sticky top-16 z-30 mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--color-brand-navy)] px-4 py-3 text-sm text-[#FFFFFF] shadow-md"
    >
      <span className="font-medium">{label}</span>
      <div className="flex items-center gap-2">
        {onDiscard && (
          <button
            type="button"
            disabled={saving}
            onClick={onDiscard}
            className="rounded-lg border border-[#FFFFFF]/25 px-3.5 py-1.5 text-xs font-medium text-[#FFFFFF] hover:bg-[var(--bg-surface)]/10 disabled:opacity-50"
          >
            Discard
          </button>
        )}
        <button
          type="button"
          disabled={saving}
          onClick={onSave}
          className="rounded-lg bg-[var(--color-brand)] px-4 py-1.5 text-xs font-medium text-[#FFFFFF] hover:bg-[var(--color-brand-hover)] disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save"}
        </button>
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  destructive = false,
  busy = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  destructive?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-brand-navy)]/45 p-4"
    >
      <div className="w-full max-w-md rounded-2xl border border-[var(--admin-border)] bg-[var(--bg-surface)] p-6 shadow-xl">
        <h2 className="text-lg font-medium text-[var(--admin-ink)]">{title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{message}</p>
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="rounded-lg border border-[var(--admin-border)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-medium text-[var(--admin-ink)] hover:bg-[var(--admin-canvas)]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className={`rounded-lg px-4 py-2 text-sm font-medium text-[#FFFFFF] disabled:opacity-60 ${
              destructive
                ? "bg-[#B91C1C] hover:bg-[#991B1B]"
                : "bg-[var(--color-brand)] hover:bg-[var(--color-brand-hover)]"
            }`}
          >
            {busy ? "Working..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
