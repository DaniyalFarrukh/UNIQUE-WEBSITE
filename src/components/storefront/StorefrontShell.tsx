"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, Menu, ShoppingBag, X } from "lucide-react";
import type { StorefrontShellData } from "@/lib/storefront/queries";
import { StorefrontMotionConfig } from "@/components/ui/motion-primitives";
import { CartProvider, useCart } from "./CartProvider";
import { IntroWritingSplash } from "./IntroWritingSplash";

const PRODUCT_LINKS = [
  { label: "All Products", href: "/shop" },
  { label: "Pro 8-Electrode", href: "/products/pro-8-electrode" },
  { label: "Handle Edition", href: "/products/handle-edition" },
  { label: "Smart Food Scale", href: "/products/smart-food-scale" },
];

function HeaderBar({ shell }: { shell: StorefrontShellData }) {
  const { totalCount, openCart } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setProductsOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[var(--border-subtle)] bg-[#FFFFFF]">
      {shell.announcement.enabled && (
        <div className="bg-[var(--color-brand)] px-4 py-2 text-center text-xs leading-relaxed text-[#FFFFFF]">
          <span>{shell.announcement.text}</span>
          {shell.announcement.link_label && shell.announcement.link_href && (
            <Link
              href={shell.announcement.link_href}
              className="ml-2 inline-block font-medium text-[#FFFFFF]/80 underline underline-offset-2 hover:text-[#FFFFFF]"
            >
              {shell.announcement.link_label}
            </Link>
          )}
        </div>
      )}

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="grid h-20 grid-cols-[auto_1fr] items-center gap-4 lg:grid-cols-[1fr_auto_1fr]">
          {/* Left: Custom Unique Scales US LOGO */}
          <Link
            href="/"
            aria-label={shell.config.storeName}
            className="flex shrink-0 items-center justify-self-start"
          >
            <img
              src="/us-logo-nav.jpeg"
              alt={shell.config.storeName}
              className="h-9 w-auto object-contain sm:h-11"
            />
          </Link>

          {/* Center: Phantom-style unified white pill navbar centered in the middle */}
          <nav
            aria-label="Primary"
            className="hidden items-center justify-self-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[#FFFFFF] px-2.5 py-1.5 lg:flex"
          >
            <Link
              href="/"
              className="rounded-full px-4 py-1.5 text-[14px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--color-brand)]"
            >
              Home
            </Link>

            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setProductsOpen((v) => !v)}
                aria-expanded={productsOpen}
                className="inline-flex items-center gap-1 rounded-full px-4 py-1.5 text-[14px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--color-brand)]"
              >
                <span>Products</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-[var(--text-muted)] transition-transform ${
                    productsOpen ? "rotate-180" : ""
                  }`}
                  strokeWidth={1.75}
                />
              </button>

              <AnimatePresence>
                {productsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    transition={{ type: "spring", stiffness: 460, damping: 32 }}
                    style={{ willChange: "transform, opacity" }}
                    className="absolute left-0 top-full z-50 mt-3 w-56 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5 shadow-[0_12px_32px_rgba(15,30,56,0.1)]"
                  >
                    {PRODUCT_LINKS.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setProductsOpen(false)}
                        className="block rounded-xl px-3.5 py-2 text-[14px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--color-brand)]"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Link
              href="/about"
              className="rounded-full px-4 py-1.5 text-[14px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--color-brand)]"
            >
              About Us
            </Link>
          </nav>

          {/* Right: Cart + Login + Sign Up (desktop) & Cart + Menu (mobile) */}
          <div className="flex shrink-0 items-center justify-self-end gap-2">
            <button
              type="button"
              onClick={openCart}
              aria-label={`Open cart (${totalCount} items)`}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[#FFFFFF] px-3.5 text-[14px] font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--color-brand)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-brand)]"
            >
              <ShoppingBag className="h-4 w-4 text-[var(--color-brand)]" strokeWidth={1.75} />
              <span className="hidden sm:inline">Cart</span>
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--bg-pill)] px-1.5 text-[12px] tabular-nums text-[var(--text-primary)]">
                {totalCount}
              </span>
            </button>

            <Link
              href="/account?mode=signin"
              className="hidden h-10 items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 text-[14px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)] lg:inline-flex"
            >
              Login
            </Link>

            <Link
              href="/account?mode=signup"
              className="hidden h-10 items-center rounded-full bg-[var(--color-brand)] px-5 text-[14px] font-medium text-[#FFFFFF] shadow-xs transition-colors hover:bg-[var(--color-brand-hover)] lg:inline-flex"
            >
              Sign Up
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)] lg:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" strokeWidth={1.75} />
              ) : (
                <Menu className="h-4 w-4" strokeWidth={1.75} />
              )}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.nav
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
              style={{ willChange: "transform, opacity" }}
              aria-label="Mobile navigation"
              className="mb-3 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-md lg:hidden"
            >
            <ul className="space-y-1">
              <li>
                <Link
                  href="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-full px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/shop"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-full px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                >
                  Products — All Scales
                </Link>
              </li>
              <li>
                <Link
                  href="/products/pro-8-electrode"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-full px-6 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                >
                  Pro 8-Electrode
                </Link>
              </li>
              <li>
                <Link
                  href="/products/handle-edition"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-full px-6 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                >
                  Handle Edition
                </Link>
              </li>
              <li>
                <Link
                  href="/products/smart-food-scale"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-full px-6 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                >
                  Smart Food Scale
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-full px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                >
                  About Us
                </Link>
              </li>
            </ul>
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[var(--border-subtle)] pt-3">
              <Link
                href="/account?mode=signin"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2.5 text-center text-sm font-medium text-[var(--text-primary)]"
              >
                Login
              </Link>
              <Link
                href="/account?mode=signup"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-full bg-[var(--color-brand)] py-2.5 text-center text-sm font-medium text-[#FFFFFF]"
              >
                Sign Up
              </Link>
            </div>
          </motion.nav>
        )}
        </AnimatePresence>
      </div>
    </header>
  );
}

function FooterSection({ shell }: { shell: StorefrontShellData }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const onSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setMessage("");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setMessage(data.error || "Unable to subscribe");
        return;
      }
      setStatus("success");
      setMessage(data.message || "Subscribed.");
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again.");
    }
  };

  return (
    <footer className="mx-auto max-w-[1440px] px-4 pb-8 pt-10 sm:px-6 lg:px-8">
      <div className="rounded-[28px] bg-[var(--bg-subtle)] px-6 py-12 sm:px-10 lg:px-12 lg:py-14">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-4">
            <h2 className="text-[28px] font-normal leading-[1.12] tracking-[-0.03em] text-[var(--text-primary)]">
              Good things,
              <br />
              occasionally.
            </h2>
            <p className="mt-4 text-xs leading-relaxed text-[var(--text-muted)]">
              Works with the Unique Health app (independent store, not affiliated with Unique Health). Not a medical device. Readings are estimates.
            </p>
          </div>

          <div className="min-w-0 lg:col-span-4">
            <p className="text-[14px] leading-relaxed text-[var(--text-primary)]">
              News from {shell.config.storeName}, new additions and restock alerts. A note now and then.
            </p>
            <form onSubmit={onSubscribe} className="mt-5">
              <label htmlFor="footer-newsletter" className="sr-only">
                Email address
              </label>
              <div className="flex items-center rounded-full bg-[var(--bg-surface)] p-1.5 pl-4">
                <input
                  id="footer-newsletter"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  className="min-w-0 flex-1 bg-transparent text-[13.5px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="shrink-0 rounded-full bg-[var(--color-brand)] px-5 py-2 text-[13px] font-normal text-[#FFFFFF] transition-colors hover:bg-[var(--color-brand-hover)] disabled:opacity-60"
                >
                  {status === "loading" ? "Saving..." : "Subscribe"}
                </button>
              </div>
              {message && (
                <p
                  role="status"
                  className={`mt-2 text-xs ${
                    status === "error" ? "text-[#B42318]" : "text-[var(--text-primary)]"
                  }`}
                >
                  {message}
                </p>
              )}
            </form>
          </div>

          <div className="grid min-w-0 grid-cols-2 gap-8 lg:col-span-4 lg:pl-8">
            <div>
              <ul className="space-y-2.5 text-[14px] text-[var(--text-primary)]">
                <li>
                  <Link href="/shop" className="hover:opacity-65">
                    Shop
                  </Link>
                </li>
                <li>
                  <Link href="/products/pro-8-electrode" className="hover:opacity-65">
                    Pro 8-Electrode
                  </Link>
                </li>
                <li>
                  <Link href="/products/handle-edition" className="hover:opacity-65">
                    Handle Edition
                  </Link>
                </li>
                <li>
                  <Link href="/products/smart-food-scale" className="hover:opacity-65">
                    Smart Food Scale
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <ul className="space-y-2.5 text-[14px] text-[var(--text-primary)]">
                {shell.menus.footer_company.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="hover:opacity-65">
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href="/returns" className="hover:opacity-65">
                    Returns
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-col justify-between gap-3 px-2 text-[12.5px] text-[var(--text-muted)] sm:flex-row">
        <p>
          © {new Date().getFullYear()} {shell.config.storeName}. Currency: {shell.config.currency}.
        </p>
        <div className="flex flex-wrap gap-5">
          {shell.menus.footer_policies.map((item) => (
            <Link key={item.href} href={item.href} className="hover:text-[var(--text-primary)]">
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}

export function StorefrontShell({
  shell,
  children,
}: {
  shell: StorefrontShellData;
  children: React.ReactNode;
}) {
  return (
    <StorefrontMotionConfig>
      <CartProvider currency={shell.config.currency}>
        <div className="storefront-theme flex min-h-screen w-full flex-col overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-primary)]">
          <IntroWritingSplash />
          <HeaderBar shell={shell} />
          <main className="min-w-0 w-full flex-1">{children}</main>
          <FooterSection shell={shell} />
        </div>
      </CartProvider>
    </StorefrontMotionConfig>
  );
}
