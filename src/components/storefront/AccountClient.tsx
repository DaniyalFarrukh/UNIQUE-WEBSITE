"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { formatPrice } from "@/lib/format";

interface AccountOrder {
  id: string;
  order_number: string;
  payment_method: string;
  payment_status: string;
  fulfilment_status: string;
  tracking_number: string | null;
  total: number;
  currency: string;
  created_at: string;
  order_items: Array<{
    id: string;
    title_snapshot: string;
    variant_snapshot: string;
    quantity: number;
    line_total: number;
  }>;
}

export function AccountClient() {
  const [loading, setLoading] = useState(true);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [authError, setAuthError] = useState("");
  const [authBusy, setAuthBusy] = useState(false);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [line1, setLine1] = useState("");
  const [city, setCity] = useState("");
  const [profileStatus, setProfileStatus] = useState("");
  const [orders, setOrders] = useState<AccountOrder[]>([]);

  const loadAccount = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/account/profile");
      if (res.status === 401) {
        setUserEmail(null);
        setOrders([]);
        return;
      }
      const data = await res.json();
      setUserEmail(data.user?.email ?? null);
      setFullName(data.customer?.full_name ?? "");
      setPhone(data.customer?.phone ?? "");
      setLine1(data.customer?.default_address?.line1 ?? "");
      setCity(data.customer?.default_address?.city ?? "");
      setOrders(data.orders ?? []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("mode") === "signup") {
      setAuthMode("signup");
    } else if (params.get("mode") === "signin") {
      setAuthMode("signin");
    }
    loadAccount();
  }, []);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthBusy(true);
    setAuthError("");
    const supabase = createClient();

    try {
      if (authMode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({
          email: emailInput,
          password: passwordInput,
        });
        if (error) {
          setAuthError(error.message);
          return;
        }
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: emailInput,
          password: passwordInput,
        });
        if (error) {
          setAuthError(error.message);
          return;
        }
        if (!data.session) {
          setAuthError("Check your email to confirm your account before signing in.");
          return;
        }
      }
      await loadAccount();
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileStatus("Saving...");
    const res = await fetch("/api/account/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName,
        phone,
        defaultAddress:
          line1.trim() && city.trim()
            ? {
                fullName: fullName || "Customer",
                line1,
                city,
                country: "Pakistan",
              }
            : null,
      }),
    });
    const data = await res.json();
    setProfileStatus(res.ok ? data.message || "Saved." : data.error || "Unable to save");
  };

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    setUserEmail(null);
    setOrders([]);
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-sm text-[var(--text-muted)]">
        Loading account...
      </div>
    );
  }

  if (!userEmail) {
    return (
      <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
          <h1 className="text-2xl font-medium text-[var(--text-primary)]">
            {authMode === "signin" ? "Customer sign in" : "Create an account"}
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            Save your shipping details and view your order history. Guest orders can be looked up
            anytime on{" "}
            <Link href="/track-order" className="text-[var(--color-brand)] underline">
              Track Order
            </Link>
            .
          </p>

          <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="acc-email" className="block text-xs font-medium text-[var(--text-secondary)]">
                Email
              </label>
              <input
                id="acc-email"
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="acc-pass" className="block text-xs font-medium text-[var(--text-secondary)]">
                Password
              </label>
              <input
                id="acc-pass"
                type="password"
                required
                minLength={8}
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-sm"
              />
            </div>
            {authError && (
              <p role="alert" className="text-xs text-[#B91C1C]">
                {authError}
              </p>
            )}
            <button
              type="submit"
              disabled={authBusy}
              className="w-full rounded-lg bg-[var(--color-brand)] px-5 py-2.5 text-sm font-medium text-[#FFFFFF] hover:bg-[var(--color-brand-hover)] disabled:opacity-60"
            >
              {authBusy
                ? "Please wait..."
                : authMode === "signin"
                  ? "Sign in"
                  : "Create account"}
            </button>
          </form>

          <button
            type="button"
            onClick={() => {
              setAuthMode(authMode === "signin" ? "signup" : "signin");
              setAuthError("");
            }}
            className="mt-4 text-xs font-medium text-[var(--color-brand)] hover:underline"
          >
            {authMode === "signin"
              ? "Need an account? Register"
              : "Already have an account? Sign in"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
        <div>
          <h1 className="text-3xl font-medium text-[var(--text-primary)]">Account</h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">{userEmail}</p>
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--color-brand)]"
        >
          Sign out
        </button>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleSaveProfile}
          className="min-w-0 space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 lg:col-span-5"
        >
          <h2 className="text-lg font-medium text-[var(--text-primary)]">Profile & default address</h2>
          <div>
            <label htmlFor="prof-name" className="block text-xs font-medium text-[var(--text-secondary)]">
              Full name
            </label>
            <input
              id="prof-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="prof-phone" className="block text-xs font-medium text-[var(--text-secondary)]">
              Phone
            </label>
            <input
              id="prof-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="prof-line1" className="block text-xs font-medium text-[var(--text-secondary)]">
              Street address
            </label>
            <input
              id="prof-line1"
              type="text"
              value={line1}
              onChange={(e) => setLine1(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="prof-city" className="block text-xs font-medium text-[var(--text-secondary)]">
              City
            </label>
            <input
              id="prof-city"
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-[var(--color-brand)] px-4 py-2 text-sm font-medium text-[#FFFFFF]"
          >
            Save profile
          </button>
          {profileStatus && <p className="text-xs text-[var(--color-brand)]">{profileStatus}</p>}
        </form>

        <section className="min-w-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 lg:col-span-7">
          <h2 className="text-lg font-medium text-[var(--text-primary)]">Order history</h2>
          {orders.length === 0 ? (
            <p className="mt-4 text-sm text-[var(--text-muted)]">
              You have not placed any orders on this account yet.
            </p>
          ) : (
            <ul className="mt-4 space-y-4">
              {orders.map((ord) => (
                <li
                  key={ord.id}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-[var(--text-primary)]">{ord.order_number}</span>
                    <span className="font-medium tabular-nums text-[var(--text-primary)]">
                      {formatPrice(ord.total, ord.currency)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs capitalize text-[var(--text-muted)]">
                    {ord.fulfilment_status} · Payment: {ord.payment_status.replace("_", " ")}
                    {ord.tracking_number ? ` · Tracking: ${ord.tracking_number}` : ""}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
