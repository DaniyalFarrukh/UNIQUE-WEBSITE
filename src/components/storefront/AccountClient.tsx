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
      if (!res.ok) {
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
    } catch {
      setUserEmail(null);
      setOrders([]);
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
        const redirectBase =
          process.env.NEXT_PUBLIC_SITE_URL || window.location.origin;
        const { data, error } = await supabase.auth.signUp({
          email: emailInput,
          password: passwordInput,
          options: {
            emailRedirectTo: `${redirectBase.replace(/\/$/, "")}/account`,
          },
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

  const inputCls =
    "mt-1 w-full rounded-[10px] border border-[#C9C9C9] bg-[#FFFFFF] px-3.5 py-2.5 text-base text-[#0F0F0F] focus:border-[#0F0F0F] focus:outline-none sm:text-[14px]";

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-[14px] text-[#0F0F0F]/55">
        Loading account...
      </div>
    );
  }

  if (!userEmail) {
    return (
      <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
        <div className="rounded-[12px] border border-[#E5E5E5] bg-[#FFFFFF] p-6 sm:p-8">
          <h1 className="text-[28px] font-normal tracking-[-0.02em] text-[#0F0F0F]">
            {authMode === "signin" ? "Customer sign in" : "Create an account"}
          </h1>
          <p className="mt-2 text-[14px] text-[#0F0F0F]/70">
            Save your shipping details and view your order history. Guest orders can be looked up
            anytime on{" "}
            <Link href="/track-order" className="text-[#6784FE] underline">
              Track Order
            </Link>
            .
          </p>

          <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="acc-email" className="block text-[12px] font-medium text-[#0F0F0F]/70">
                Email
              </label>
              <input
                id="acc-email"
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="acc-pass" className="block text-[12px] font-medium text-[#0F0F0F]/70">
                Password
              </label>
              <input
                id="acc-pass"
                type="password"
                required
                minLength={8}
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                className={inputCls}
              />
            </div>
            {authError && (
              <p role="alert" className="text-xs text-[#D93421]">
                {authError}
              </p>
            )}
            <button
              type="submit"
              disabled={authBusy}
              className="w-full rounded-[16px] bg-[#6784FE] px-5 py-3 text-[14.5px] font-medium text-[#FFFFFF] hover:bg-[#5570E0] disabled:opacity-60"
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
            className="mt-4 text-[13px] font-medium text-[#6784FE] hover:underline"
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
    <div className="mx-auto max-w-[1100px] px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-6">
        <div>
          <h1 className="text-[32px] font-normal tracking-[-0.02em] text-[#0F0F0F]">Account</h1>
          <p className="mt-1 text-[14px] text-[#0F0F0F]/60">{userEmail}</p>
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          className="rounded-[16px] border border-[#0F0F0F] bg-[#FFFFFF] px-5 py-2 text-[14px] font-medium text-[#0F0F0F] hover:bg-[#0F0F0F] hover:text-[#FFFFFF]"
        >
          Sign out
        </button>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleSaveProfile}
          className="min-w-0 space-y-4 rounded-[12px] border border-[#E5E5E5] bg-[#FFFFFF] p-6 lg:col-span-5"
        >
          <h2 className="text-[18px] font-medium text-[#0F0F0F]">Profile &amp; default address</h2>
          <div>
            <label htmlFor="prof-name" className="block text-[12px] font-medium text-[#0F0F0F]/70">
              Full name
            </label>
            <input
              id="prof-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="prof-phone" className="block text-[12px] font-medium text-[#0F0F0F]/70">
              Phone
            </label>
            <input
              id="prof-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="prof-line1" className="block text-[12px] font-medium text-[#0F0F0F]/70">
              Street address
            </label>
            <input
              id="prof-line1"
              type="text"
              value={line1}
              onChange={(e) => setLine1(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="prof-city" className="block text-[12px] font-medium text-[#0F0F0F]/70">
              City
            </label>
            <input
              id="prof-city"
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className={inputCls}
            />
          </div>
          <button
            type="submit"
            className="rounded-[16px] bg-[#6784FE] px-5 py-2.5 text-[14px] font-medium text-[#FFFFFF] hover:bg-[#5570E0]"
          >
            Save profile
          </button>
          {profileStatus && <p className="text-xs text-[#6784FE]">{profileStatus}</p>}
        </form>

        <section className="min-w-0 rounded-[12px] border border-[#E5E5E5] bg-[#FFFFFF] p-6 lg:col-span-7">
          <h2 className="text-[18px] font-medium text-[#0F0F0F]">Order history</h2>
          {orders.length === 0 ? (
            <p className="mt-4 text-[14px] text-[#0F0F0F]/55">
              You have not placed any orders on this account yet.
            </p>
          ) : (
            <ul className="mt-4 space-y-4">
              {orders.map((ord) => (
                <li
                  key={ord.id}
                  className="rounded-[8px] border border-[#E5E5E5] bg-[#F7F7F7] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-medium text-[#0F0F0F]">{ord.order_number}</span>
                    <span className="font-medium tabular-nums text-[#0F0F0F]">
                      {formatPrice(ord.total, ord.currency)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs capitalize text-[#0F0F0F]/60">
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
