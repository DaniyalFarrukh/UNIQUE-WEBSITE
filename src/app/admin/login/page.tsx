"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");

    const supabase = createClient();
    const { data, error: signInErr } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInErr || !data.user) {
      setError(signInErr?.message || "Invalid credentials");
      setBusy(false);
      return;
    }

    const { data: staff } = await supabase
      .from("staff_users")
      .select("id, is_active")
      .eq("auth_user_id", data.user.id)
      .eq("is_active", true)
      .maybeSingle();

    if (!staff) {
      await supabase.auth.signOut();
      setError("This account does not have active staff access.");
      setBusy(false);
      return;
    }

    router.push("/admin");
    router.refresh();
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--admin-canvas)] px-4">
      <div className="w-full max-w-sm rounded-2xl border border-[var(--admin-border)] bg-[var(--bg-surface)] p-6 sm:p-8">
        <h1 className="text-xl font-semibold text-[var(--admin-ink)]">Unique Scales Admin</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Sign in with your Owner or Staff account.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="adm-email" className="block text-xs font-medium text-[var(--text-secondary)]">
              Staff email
            </label>
            <input
              id="adm-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2 text-sm text-[var(--admin-ink)]"
            />
          </div>
          <div>
            <label htmlFor="adm-pass" className="block text-xs font-medium text-[var(--text-secondary)]">
              Password
            </label>
            <input
              id="adm-pass"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3 py-2 text-sm text-[var(--admin-ink)]"
            />
          </div>
          {error && (
            <p role="alert" className="text-xs text-[#B91C1C]">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-lg bg-[var(--color-brand)] px-4 py-2.5 text-sm font-medium text-[#FFFFFF] hover:bg-[var(--color-brand-hover)] disabled:opacity-60"
          >
            {busy ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}
