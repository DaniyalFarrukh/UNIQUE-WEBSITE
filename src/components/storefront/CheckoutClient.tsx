"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { formatPrice } from "@/lib/format";
import type { PricingQuote } from "@/lib/checkout/pricing";
import type { PublicStoreConfig } from "@/lib/storefront/queries";
import { useCart } from "./CartProvider";

export function CheckoutClient({
  initialEmail = "",
  initialName = "",
  initialPhone = "",
  initialAddress,
  paymentMethods,
  currency,
}: {
  initialEmail?: string;
  initialName?: string;
  initialPhone?: string;
  initialAddress?: {
    line1?: string;
    line2?: string;
    city?: string;
    province?: string;
    postalCode?: string;
    country?: string;
  } | null;
  paymentMethods: PublicStoreConfig["paymentMethods"];
  currency: string;
}) {
  const router = useRouter();
  const { items, clearCart } = useCart();

  const [email, setEmail] = useState(initialEmail);
  const [phone, setPhone] = useState(initialPhone);
  const [fullName, setFullName] = useState(initialName);
  const [line1, setLine1] = useState(initialAddress?.line1 || "");
  const [line2, setLine2] = useState(initialAddress?.line2 || "");
  const [city, setCity] = useState(initialAddress?.city || "");
  const [province, setProvince] = useState(initialAddress?.province || "");
  const [postalCode, setPostalCode] = useState(initialAddress?.postalCode || "");

  const codEnabled = paymentMethods.cod?.enabled ?? true;
  const bankEnabled = paymentMethods.bank_transfer?.enabled ?? true;
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "bank_transfer">(
    codEnabled ? "cod" : "bank_transfer"
  );

  const [discountInput, setDiscountInput] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState("");
  const [discountError, setDiscountError] = useState("");

  const [quote, setQuote] = useState<PricingQuote | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [quoteError, setQuoteError] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    if (items.length === 0) {
      setQuote(null);
      return;
    }

    let cancelled = false;
    setQuoteLoading(true);
    setQuoteError("");
    setDiscountError("");

    fetch("/api/checkout/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
        discountCode: appliedDiscount,
      }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          if (appliedDiscount) {
            setDiscountError(data.error || "Invalid discount code");
            setAppliedDiscount("");
          } else {
            setQuoteError(data.error || "Unable to verify pricing");
          }
          return;
        }
        setQuote(data.quote);
      })
      .catch(() => {
        if (!cancelled) setQuoteError("Network error while verifying cart totals.");
      })
      .finally(() => {
        if (!cancelled) setQuoteLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [items, appliedDiscount]);

  const applyDiscount = (e: React.FormEvent) => {
    e.preventDefault();
    setDiscountError("");
    setAppliedDiscount(discountInput.trim().toUpperCase());
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    setSubmitting(true);
    setSubmitError("");

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
          discountCode: appliedDiscount,
          paymentMethod,
          email,
          phone,
          shippingAddress: {
            fullName,
            line1,
            line2,
            city,
            province,
            postalCode,
            country: "Pakistan",
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || "Unable to place order.");
        setSubmitting(false);
        return;
      }

      clearCart();
      router.push(data.confirmationUrl);
    } catch {
      setSubmitError("Network error while placing order. Please try again.");
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center">
          <h1 className="text-2xl font-medium text-[var(--text-primary)]">Your cart is empty</h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Add a body composition scale or nutrition scale before checking out.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-block rounded-lg bg-[var(--color-brand)] px-5 py-2.5 text-sm font-medium text-[#FFFFFF]"
          >
            Browse scales
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-medium tracking-tight text-[var(--text-primary)]">Checkout</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Guest checkout or signed-in order tracking. All prices calculated on the server.
          </p>
        </div>
        {!initialEmail && (
          <Link href="/account" className="text-sm font-medium text-[var(--color-brand)] hover:underline">
            Have an account? Sign in
          </Link>
        )}
      </div>

      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        <form onSubmit={handlePlaceOrder} className="min-w-0 space-y-6 lg:col-span-7">
          {/* Contact */}
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <h2 className="text-lg font-medium text-[var(--text-primary)]">Contact details</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="co-email" className="block text-xs font-medium text-[var(--text-secondary)]">
                  Email for order updates
                </label>
                <input
                  id="co-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
                />
              </div>
              <div>
                <label htmlFor="co-phone" className="block text-xs font-medium text-[var(--text-secondary)]">
                  Mobile / WhatsApp number
                </label>
                <input
                  id="co-phone"
                  type="tel"
                  required
                  minLength={7}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0300 1234567"
                  className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
                />
              </div>
            </div>
          </section>

          {/* Shipping Address */}
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <h2 className="text-lg font-medium text-[var(--text-primary)]">Shipping address</h2>
            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor="co-name" className="block text-xs font-medium text-[var(--text-secondary)]">
                  Full name
                </label>
                <input
                  id="co-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
                />
              </div>
              <div>
                <label htmlFor="co-line1" className="block text-xs font-medium text-[var(--text-secondary)]">
                  Street address
                </label>
                <input
                  id="co-line1"
                  type="text"
                  required
                  value={line1}
                  onChange={(e) => setLine1(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
                />
              </div>
              <div>
                <label htmlFor="co-line2" className="block text-xs font-medium text-[var(--text-secondary)]">
                  Apartment / landmark (optional)
                </label>
                <input
                  id="co-line2"
                  type="text"
                  value={line2}
                  onChange={(e) => setLine2(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="co-city" className="block text-xs font-medium text-[var(--text-secondary)]">
                    City
                  </label>
                  <input
                    id="co-city"
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
                  />
                </div>
                <div>
                  <label htmlFor="co-province" className="block text-xs font-medium text-[var(--text-secondary)]">
                    Province (optional)
                  </label>
                  <input
                    id="co-province"
                    type="text"
                    value={province}
                    onChange={(e) => setProvince(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
                  />
                </div>
                <div>
                  <label htmlFor="co-postal" className="block text-xs font-medium text-[var(--text-secondary)]">
                    Postal code (optional)
                  </label>
                  <input
                    id="co-postal"
                    type="text"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Payment Method */}
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <h2 className="text-lg font-medium text-[var(--text-primary)]">Payment method</h2>
            <div className="mt-4 space-y-3">
              {codEnabled && (
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === "cod"}
                    onChange={() => setPaymentMethod("cod")}
                    className="mt-1 accent-[var(--color-brand)]"
                  />
                  <div>
                    <p className="text-sm font-medium text-[var(--text-primary)]">
                      {paymentMethods.cod?.label || "Cash on Delivery"}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                      {paymentMethods.cod?.instructions || "Pay in cash when your order arrives."}
                    </p>
                  </div>
                </label>
              )}

              {bankEnabled && (
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === "bank_transfer"}
                    onChange={() => setPaymentMethod("bank_transfer")}
                    className="mt-1 accent-[var(--color-brand)]"
                  />
                  <div>
                    <p className="text-sm font-medium text-[var(--text-primary)]">
                      {paymentMethods.bank_transfer?.label || "Bank Transfer"}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                      {paymentMethods.bank_transfer?.instructions ||
                        "Bank details appear after placing your order."}
                    </p>
                  </div>
                </label>
              )}
            </div>
          </section>

          {submitError && (
            <div
              role="alert"
              className="rounded-xl border border-[#B91C1C]/30 bg-[#FEE2E2] px-4 py-3 text-sm text-[#B91C1C]"
            >
              {submitError}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || quoteLoading || Boolean(quoteError)}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--color-buy)] px-6 py-3.5 text-sm font-semibold text-[var(--color-buy-ink)] transition-colors hover:bg-[var(--color-buy-hover)] disabled:cursor-not-allowed disabled:bg-[var(--bg-muted)] disabled:text-[var(--text-muted)]"
          >
            <Lock className="h-4 w-4" strokeWidth={1.5} />
            <span>{submitting ? "Placing order..." : "Place order"}</span>
          </button>
        </form>

        {/* Order Summary */}
        <aside className="min-w-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 lg:col-span-5">
          <h2 className="text-lg font-medium text-[var(--text-primary)]">Order summary</h2>

          <ul className="mt-4 divide-y divide-[var(--border-subtle)]">
            {items.map((item) => (
              <li key={item.variantId} className="flex items-center justify-between gap-4 py-3 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-medium text-[var(--text-primary)]">
                    {item.title} × {item.quantity}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">{item.variantTitle}</p>
                </div>
                <span className="shrink-0 font-medium tabular-nums text-[var(--text-primary)]">
                  {formatPrice(item.unitPrice * item.quantity, currency)}
                </span>
              </li>
            ))}
          </ul>

          <form onSubmit={applyDiscount} className="mt-4 border-t border-[var(--border-subtle)] pt-4">
            <label htmlFor="co-discount" className="block text-xs font-medium text-[var(--text-secondary)]">
              Discount code
            </label>
            <div className="mt-1.5 flex gap-2">
              <input
                id="co-discount"
                type="text"
                value={discountInput}
                onChange={(e) => setDiscountInput(e.target.value)}
                placeholder="Enter code"
                className="min-w-0 flex-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3 py-2 text-sm uppercase text-[var(--text-primary)]"
              />
              <button
                type="submit"
                className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--color-brand)]"
              >
                Apply
              </button>
            </div>
            {discountError && <p className="mt-1.5 text-xs text-[#B91C1C]">{discountError}</p>}
            {quote?.discountCode && (
              <div className="mt-2 flex items-center justify-between text-xs text-[var(--color-brand)]">
                <span>
                  Applied {quote.discountCode} ({quote.discountNote})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setAppliedDiscount("");
                    setDiscountInput("");
                  }}
                  className="underline"
                >
                  Remove
                </button>
              </div>
            )}
          </form>

          {quoteError && (
            <p className="mt-4 text-xs text-[#B91C1C]">{quoteError}</p>
          )}

          {quote && (
            <dl className="mt-5 space-y-2.5 border-t border-[var(--border-subtle)] pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-[var(--text-secondary)]">Subtotal</dt>
                <dd className="tabular-nums text-[var(--text-primary)]">
                  {formatPrice(quote.subtotal, quote.currency)}
                </dd>
              </div>
              {quote.discountAmount > 0 && (
                <div className="flex justify-between text-[var(--color-brand)]">
                  <dt>Discount ({quote.discountCode})</dt>
                  <dd className="tabular-nums">
                    -{formatPrice(quote.discountAmount, quote.currency)}
                  </dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-[var(--text-secondary)]">{quote.shippingLabel}</dt>
                <dd className="tabular-nums text-[var(--text-primary)]">
                  {quote.shippingAmount === 0
                    ? "Free"
                    : formatPrice(quote.shippingAmount, quote.currency)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-[var(--border-subtle)] pt-3 text-base font-semibold">
                <dt className="text-[var(--text-primary)]">Total</dt>
                <dd className="tabular-nums text-[var(--text-primary)]">
                  {formatPrice(quote.total, quote.currency)}
                </dd>
              </div>
            </dl>
          )}
        </aside>
      </div>
    </div>
  );
}
