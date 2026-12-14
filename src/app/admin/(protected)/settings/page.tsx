"use client";

import React, { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { UnsavedSaveBar } from "@/components/admin/AdminControls";

export default function AdminSettingsPage() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["admin-settings"],
    queryFn: async () => {
      const res = await fetch("/api/admin/settings");
      return res.json();
    },
  });

  const s = data?.settings;
  const isOwner = data?.currentRole === "owner";

  const [storeName, setStoreName] = useState("Unique Scales");
  const [supportEmail, setSupportEmail] = useState("");
  const [supportPhone, setSupportPhone] = useState("");
  const [ownerAlertEmail, setOwnerAlertEmail] = useState("");
  const [currency, setCurrency] = useState("PKR");
  const [shippingLabel, setShippingLabel] = useState("Standard Courier Shipping");
  const [shippingAmount, setShippingAmount] = useState("350");
  const [shippingFreeOver, setShippingFreeOver] = useState("25000");
  const [codEnabled, setCodEnabled] = useState(true);
  const [codInstructions, setCodInstructions] = useState("");
  const [bankEnabled, setBankEnabled] = useState(true);
  const [bankInstructions, setBankInstructions] = useState("");
  const [ga4Id, setGa4Id] = useState("");
  const [gscToken, setGscToken] = useState("");
  const [savedSnapshot, setSavedSnapshot] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  // Add staff form (Owner only)
  const [staffEmail, setStaffEmail] = useState("");
  const [staffName, setStaffName] = useState("");
  const [staffPassword, setStaffPassword] = useState("");
  const [staffRole, setStaffRole] = useState<"staff" | "owner">("staff");

  useEffect(() => {
    if (!s) return;
    const rate = s.shipping_rates?.[0] ?? {};
    const cod = s.payment_methods?.cod ?? {};
    const bank = s.payment_methods?.bank_transfer ?? {};
    const vals = {
      storeName: s.store_name || "Unique Scales",
      supportEmail: s.support_email || "",
      supportPhone: s.support_phone || "",
      ownerAlertEmail: s.owner_alert_email || "",
      currency: s.currency || "PKR",
      shippingLabel: rate.label || "Standard Courier Shipping",
      shippingAmount: String(rate.amount ?? 350),
      shippingFreeOver: String(rate.free_over ?? 25000),
      codEnabled: cod.enabled ?? true,
      codInstructions: cod.instructions || "",
      bankEnabled: bank.enabled ?? true,
      bankInstructions: bank.instructions || "",
      ga4Id: s.ga4_measurement_id || "",
      gscToken: s.gsc_verification_token || "",
    };
    setStoreName(vals.storeName);
    setSupportEmail(vals.supportEmail);
    setSupportPhone(vals.supportPhone);
    setOwnerAlertEmail(vals.ownerAlertEmail);
    setCurrency(vals.currency);
    setShippingLabel(vals.shippingLabel);
    setShippingAmount(vals.shippingAmount);
    setShippingFreeOver(vals.shippingFreeOver);
    setCodEnabled(vals.codEnabled);
    setCodInstructions(vals.codInstructions);
    setBankEnabled(vals.bankEnabled);
    setBankInstructions(vals.bankInstructions);
    setGa4Id(vals.ga4Id);
    setGscToken(vals.gscToken);
    setSavedSnapshot(JSON.stringify(vals));
  }, [s]);

  const currentSnapshot = JSON.stringify({
    storeName,
    supportEmail,
    supportPhone,
    ownerAlertEmail,
    currency,
    shippingLabel,
    shippingAmount,
    shippingFreeOver,
    codEnabled,
    codInstructions,
    bankEnabled,
    bankInstructions,
    ga4Id,
    gscToken,
  });

  const dirty = Boolean(savedSnapshot) && currentSnapshot !== savedSnapshot;

  const saveMut = useMutation({
    mutationFn: async () => {
      setErr("");
      setMsg("");
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          store_name: storeName,
          support_email: supportEmail,
          support_phone: supportPhone,
          owner_alert_email: ownerAlertEmail,
          currency,
          shipping_rates: [
            {
              id: "standard",
              label: shippingLabel,
              amount: Number(shippingAmount) || 0,
              free_over: Number(shippingFreeOver) || 0,
              estimated_days: "3-5 business days",
            },
          ],
          payment_methods: {
            cod: { enabled: codEnabled, label: "Cash on Delivery", instructions: codInstructions },
            bank_transfer: {
              enabled: bankEnabled,
              label: "Bank Transfer",
              instructions: bankInstructions,
            },
          },
          ga4_measurement_id: ga4Id.trim() || null,
          gsc_verification_token: gscToken.trim() || null,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save settings");
    },
    onSuccess: () => {
      setMsg("Settings saved.");
      queryClient.invalidateQueries({ queryKey: ["admin-settings"] });
    },
    onError: (e) => setErr(e instanceof Error ? e.message : "Save failed"),
  });

  const addStaffMut = useMutation({
    mutationFn: async () => {
      setErr("");
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "add_staff",
          email: staffEmail,
          full_name: staffName,
          password: staffPassword,
          role: staffRole,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to add staff");
    },
    onSuccess: () => {
      setStaffEmail("");
      setStaffName("");
      setStaffPassword("");
      queryClient.invalidateQueries({ queryKey: ["admin-settings"] });
    },
    onError: (e) => setErr(e instanceof Error ? e.message : "Failed"),
  });

  if (isLoading) return <p className="text-sm text-[var(--text-muted)]">Loading settings...</p>;

  return (
    <div className="space-y-6">
      <UnsavedSaveBar
        dirty={dirty && isOwner}
        saving={saveMut.isPending}
        onSave={() => saveMut.mutate()}
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold text-[var(--admin-ink)]">Settings</h1>
        {!isOwner && (
          <span className="rounded bg-[#FEF3C7] px-3 py-1 text-xs font-medium text-[#B45309]">
            Read-only for Staff role (Owner required to edit)
          </span>
        )}
      </div>

      {err && <p className="text-xs text-[#B91C1C]">{err}</p>}
      {msg && <p className="text-xs font-medium text-[var(--color-brand)]">{msg}</p>}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <section className="space-y-4 rounded-xl border border-[var(--admin-border)] bg-[var(--bg-surface)] p-5">
            <h2 className="text-sm font-semibold text-[var(--admin-ink)]">Store details & alerts</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs text-[var(--text-secondary)]">Store name</label>
                <input
                  type="text"
                  disabled={!isOwner}
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-[var(--text-secondary)]">Default currency</label>
                <input
                  type="text"
                  disabled={!isOwner}
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value.toUpperCase())}
                  className="mt-1 w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2 text-sm uppercase"
                />
              </div>
              <div>
                <label className="block text-xs text-[var(--text-secondary)]">Support email</label>
                <input
                  type="email"
                  disabled={!isOwner}
                  value={supportEmail}
                  onChange={(e) => setSupportEmail(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-[var(--text-secondary)]">
                  Owner alert email (new orders & low stock)
                </label>
                <input
                  type="email"
                  disabled={!isOwner}
                  value={ownerAlertEmail}
                  onChange={(e) => setOwnerAlertEmail(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2 text-sm"
                />
              </div>
            </div>
          </section>

          <section className="space-y-4 rounded-xl border border-[var(--admin-border)] bg-[var(--bg-surface)] p-5">
            <h2 className="text-sm font-semibold text-[var(--admin-ink)]">Shipping & payments</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs text-[var(--text-secondary)]">Shipping label</label>
                <input
                  type="text"
                  disabled={!isOwner}
                  value={shippingLabel}
                  onChange={(e) => setShippingLabel(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs text-[var(--text-secondary)]">Flat rate ({currency})</label>
                <input
                  type="number"
                  disabled={!isOwner}
                  value={shippingAmount}
                  onChange={(e) => setShippingAmount(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2 text-xs tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs text-[var(--text-secondary)]">Free over ({currency})</label>
                <input
                  type="number"
                  disabled={!isOwner}
                  value={shippingFreeOver}
                  onChange={(e) => setShippingFreeOver(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2 text-xs tabular-nums"
                />
              </div>
            </div>

            <div className="space-y-3 border-t border-[var(--admin-border)] pt-4 text-xs">
              <label className="flex items-center gap-2 font-medium">
                <input
                  type="checkbox"
                  disabled={!isOwner}
                  checked={codEnabled}
                  onChange={(e) => setCodEnabled(e.target.checked)}
                  className="accent-[var(--color-brand)]"
                />
                <span>Enable Cash on Delivery</span>
              </label>
              <input
                type="text"
                disabled={!isOwner}
                value={codInstructions}
                onChange={(e) => setCodInstructions(e.target.value)}
                placeholder="COD instructions"
                className="w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2"
              />
              <label className="flex items-center gap-2 font-medium">
                <input
                  type="checkbox"
                  disabled={!isOwner}
                  checked={bankEnabled}
                  onChange={(e) => setBankEnabled(e.target.checked)}
                  className="accent-[var(--color-brand)]"
                />
                <span>Enable Bank Transfer</span>
              </label>
              <textarea
                rows={2}
                disabled={!isOwner}
                value={bankInstructions}
                onChange={(e) => setBankInstructions(e.target.value)}
                placeholder="IBAN, account title, and instructions"
                className="w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2"
              />
            </div>
          </section>

          <section className="space-y-4 rounded-xl border border-[var(--admin-border)] bg-[var(--bg-surface)] p-5">
            <h2 className="text-sm font-semibold text-[var(--admin-ink)]">
              Analytics & Google Search Console
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs text-[var(--text-secondary)]">
                  GA4 Measurement ID (e.g. G-XXXXXXXXXX)
                </label>
                <input
                  type="text"
                  disabled={!isOwner}
                  value={ga4Id}
                  onChange={(e) => setGa4Id(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-xs text-[var(--text-secondary)]">
                  Google Search Console verification token
                </label>
                <input
                  type="text"
                  disabled={!isOwner}
                  value={gscToken}
                  onChange={(e) => setGscToken(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2 text-xs font-mono"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Staff Management (Owner only) */}
        <section className="space-y-4 rounded-xl border border-[var(--admin-border)] bg-[var(--bg-surface)] p-5 lg:col-span-5">
          <h2 className="text-sm font-semibold text-[var(--admin-ink)]">Staff roles (Owner / Staff)</h2>
          <ul className="divide-y divide-[var(--admin-border)] text-xs">
            {(data?.staff ?? []).map(
              (st: {
                id: string;
                email: string;
                full_name: string;
                role: string;
                is_active: boolean;
              }) => (
                <li key={st.id} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="font-medium text-[var(--admin-ink)]">{st.full_name || st.email}</p>
                    <p className="text-[var(--text-muted)]">{st.email}</p>
                  </div>
                  <span className="rounded bg-[var(--admin-sidebar)] px-2 py-0.5 font-medium capitalize">
                    {st.role} {st.is_active ? "" : "(disabled)"}
                  </span>
                </li>
              )
            )}
          </ul>

          {isOwner && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                addStaffMut.mutate();
              }}
              className="space-y-3 border-t border-[var(--admin-border)] pt-4 text-xs"
            >
              <p className="font-semibold text-[var(--admin-ink)]">Add staff account</p>
              <input
                type="text"
                required
                placeholder="Full name"
                value={staffName}
                onChange={(e) => setStaffName(e.target.value)}
                className="w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2"
              />
              <input
                type="email"
                required
                placeholder="Staff email"
                value={staffEmail}
                onChange={(e) => setStaffEmail(e.target.value)}
                className="w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2"
              />
              <input
                type="password"
                required
                minLength={8}
                placeholder="Temporary password (min 8 chars)"
                value={staffPassword}
                onChange={(e) => setStaffPassword(e.target.value)}
                className="w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2"
              />
              <select
                value={staffRole}
                onChange={(e) => setStaffRole(e.target.value as "staff" | "owner")}
                className="w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2"
              >
                <option value="staff">Staff</option>
                <option value="owner">Owner</option>
              </select>
              <button
                type="submit"
                disabled={addStaffMut.isPending}
                className="w-full rounded-lg bg-[var(--color-brand)] px-4 py-2 font-medium text-[#FFFFFF]"
              >
                Add staff member
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
