"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import type { StorefrontShellData } from "@/lib/storefront/queries";
import { StorefrontMotionConfig } from "@/components/ui/motion-primitives";
import { CartProvider, useCart } from "./CartProvider";

function HeaderBar({ shell }: { shell: StorefrontShellData }) {
  const { totalCount, openCart } = useCart();
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const transparentOverHero = isHome && !scrolled && !mobileMenuOpen;
  const isSolidWhite = scrolled || mobileMenuOpen;
  const inkCls = transparentOverHero ? "text-[#FFFFFF]" : "text-[#0F0F0F]";
  const iconHoverCls = transparentOverHero ? "hover:bg-[#FFFFFF]/15" : "hover:bg-[#F7F7F7]";

  return (
    <header
      className={`${
        isHome ? "fixed inset-x-0 top-0" : "sticky top-0"
      } z-40 w-full pt-[env(safe-area-inset-top)] transition-colors duration-300 ${
        transparentOverHero
          ? "bg-gradient-to-b from-[#0F0F0F]/55 to-transparent"
          : isSolidWhite
            ? "bg-[#FFFFFF] shadow-[0_2px_12px_rgba(0,0,0,0.06)]"
            : "bg-transparent"
      }`}
    >
      <div
        className={`transition-colors duration-300 ${
          isSolidWhite ? "border-b border-[#E5E5E5]" : "border-b border-transparent"
        }`}
      >
        <div className="mx-auto flex h-[66px] max-w-[1440px] items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6 lg:px-8">
          {/* Left: Custom Unique Scales US LOGO */}
          <Link
            href="/"
            aria-label={shell.config.storeName}
            className="flex shrink-0 items-center"
          >
            <img
              src={transparentOverHero ? "/us-logo-hero.png" : "/us-logo-nav.jpeg"}
              alt={shell.config.storeName}
              className="h-9 w-auto object-contain sm:h-11"
            />
          </Link>

          {/* Center: Clean single-row editorial navigation */}
          <nav
            aria-label="Primary"
            className="hidden items-center gap-7 lg:flex"
          >
            <Link
              href="/"
              className={`text-[14px] font-normal transition-opacity hover:opacity-65 ${inkCls}`}
            >
              Home
            </Link>

            <Link
              href="/shop"
              className={`text-[14px] font-normal transition-opacity hover:opacity-65 ${inkCls}`}
            >
              Scales
            </Link>

            <Link
              href="/compare"
              className={`text-[14px] font-normal transition-opacity hover:opacity-65 ${inkCls}`}
            >
              Compare
            </Link>

            <Link
              href="/about"
              className={`text-[14px] font-normal transition-opacity hover:opacity-65 ${inkCls}`}
            >
              About
            </Link>
          </nav>

          {/* Right: Minimalist 1px-stroke icon bar */}
          <div className="flex shrink-0 items-center gap-0.5 sm:gap-2">
            <Link
              href="/shop"
              aria-label="Browse all scales"
              className={`hidden h-10 w-10 items-center justify-center rounded-full transition-colors sm:inline-flex ${inkCls} ${iconHoverCls}`}
            >
              <Search className="h-[19px] w-[19px]" strokeWidth={1.5} />
            </Link>

            <Link
              href="/account"
              aria-label="Customer account"
              className={`inline-flex h-11 w-11 items-center justify-center rounded-full transition-colors sm:h-10 sm:w-10 ${inkCls} ${iconHoverCls}`}
            >
              <User className="h-[19px] w-[19px]" strokeWidth={1.5} />
            </Link>

            <button
              type="button"
              onClick={openCart}
              aria-label={`Open cart (${totalCount} items)`}
              className={`relative inline-flex h-11 min-w-11 items-center justify-center gap-1 rounded-full px-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6784FE] sm:h-10 sm:min-w-0 sm:px-2.5 ${inkCls} ${iconHoverCls}`}
            >
              <ShoppingBag className="h-[19px] w-[19px]" strokeWidth={1.5} />
              {totalCount > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#6784FE] px-1.5 text-[11px] font-medium tabular-nums text-[#FFFFFF]">
                  {totalCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={mobileMenuOpen}
              className={`inline-flex h-11 w-11 items-center justify-center rounded-full transition-colors sm:h-10 sm:w-10 lg:hidden ${inkCls} ${iconHoverCls}`}
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" strokeWidth={1.5} />
              ) : (
                <Menu className="h-5 w-5" strokeWidth={1.5} />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Inset Dark Announcement Pill Bar (matches Withings header banner) */}
      {shell.announcement.enabled && (
        <div className="mx-auto max-w-[1440px] px-4 py-1.5 sm:px-6 lg:px-8">
          <div className="rounded-[8px] bg-[#0F0F0F] px-4 py-2.5 text-center text-[13px] font-normal text-[#FFFFFF]">
            <span>{shell.announcement.text}</span>
            {shell.announcement.link_label && shell.announcement.link_href && (
              <Link
                href={shell.announcement.link_href}
                className="ml-2 inline-block font-medium text-[#FFFFFF] underline underline-offset-4 hover:opacity-80"
              >
                {shell.announcement.link_label}
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            style={{ willChange: "transform, opacity" }}
            aria-label="Mobile navigation"
            className="max-h-[calc(100svh-66px)] overflow-y-auto overscroll-contain border-b border-[#E5E5E5] bg-[#FFFFFF] px-4 pb-5 pt-2 shadow-[0_8px_24px_rgba(0,0,0,0.08)] lg:hidden"
          >
            <ul className="divide-y divide-[#EFEFEF]">
              <li>
                <Link
                  href="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-3 text-[15px] font-medium text-[#0F0F0F]"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/shop"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-3 text-[15px] font-medium text-[#0F0F0F]"
                >
                  Scales
                </Link>
              </li>
              <li>
                <Link
                  href="/compare"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-3 text-[15px] text-[#0F0F0F]"
                >
                  Compare
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-3 text-[15px] text-[#0F0F0F]"
                >
                  About
                </Link>
              </li>
            </ul>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Link
                href="/account?mode=signin"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-[16px] border border-[#0F0F0F] bg-[#FFFFFF] py-2.5 text-center text-[14px] font-medium text-[#0F0F0F]"
              >
                Sign in
              </Link>
              <Link
                href="/shop"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-[16px] bg-[#6784FE] py-2.5 text-center text-[14px] font-medium text-[#FFFFFF]"
              >
                Shop Scales
              </Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

function FooterSection({ shell }: { shell: StorefrontShellData }) {
  const pathname = usePathname();
  const hasStickyProductBar = pathname?.startsWith("/products/");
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
    <footer className="w-full bg-[#0F0F0F] text-[#FFFFFF]">
      {/* Top Disclaimer Strip */}
      <div className="border-b border-[#4E4E4E]/60">
        <div className="mx-auto max-w-[1440px] px-4 py-4 text-[12px] leading-relaxed text-[#FFFFFF]/65 sm:px-6 lg:px-8">
          Works with the Unique Health app (independent store, not affiliated with Unique Health).
          Not a medical device. Readings are estimates intended for personal wellness awareness.
        </div>
      </div>

      {/* Main Footer Grid */}
      <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-3">
            <Link
              href="/"
              aria-label={shell.config.storeName}
              className="inline-flex items-center"
            >
              <img
                src="/us-logo-hero.png"
                alt={shell.config.storeName}
                className="h-10 w-auto object-contain"
              />
            </Link>
            <p className="mt-4 max-w-xs text-[13px] leading-relaxed text-[#FFFFFF]/60">
              Precision 8-electrode body composition and TFT kitchen nutrition instruments shipped
              across Pakistan.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#4E4E4E] px-3.5 py-1.5 text-[12px] text-[#FFFFFF]/85">
              <span>EN · {shell.config.currency}</span>
            </div>
          </div>

          {/* Newsletter Column */}
          <div className="lg:col-span-4">
            <h2 className="text-[18px] font-medium tracking-[-0.01em] text-[#FFFFFF]">
              Stay informed
            </h2>
            <p className="mt-2 text-[13.5px] leading-relaxed text-[#FFFFFF]/65">
              Receive our latest product updates, restock alerts, and tracking tips first.
            </p>
            <form onSubmit={onSubscribe} className="mt-5">
              <label htmlFor="footer-newsletter" className="sr-only">
                Email address
              </label>
              <div className="flex items-center rounded-[16px] border border-[#4E4E4E] bg-transparent p-1.5 pl-4 focus-within:border-[#FFFFFF]">
                <input
                  id="footer-newsletter"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your Email"
                  className="min-w-0 flex-1 bg-transparent text-base text-[#FFFFFF] placeholder:text-[#FFFFFF]/45 focus:outline-none sm:text-[14px]"
                />
                <button
                  type="submit"
                  disabled={status === "loading"}
                  aria-label="Subscribe to newsletter"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[#FFFFFF] text-[#0F0F0F] transition-colors hover:bg-[#EAE6E0] disabled:opacity-60"
                >
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>
              {message && (
                <p
                  role="status"
                  className={`mt-2.5 text-xs ${
                    status === "error" ? "text-[#E46287]" : "text-[#62E795]"
                  }`}
                >
                  {message}
                </p>
              )}
            </form>
          </div>

          {/* 4-Column Navigation Links */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-5 lg:pl-6">
            <div>
              <h3 className="text-[13px] font-medium text-[#FFFFFF]">Scales</h3>
              <ul className="mt-3.5 space-y-2.5 text-[13.5px] text-[#FFFFFF]/65">
                <li>
                  <Link href="/shop" className="transition-colors hover:text-[#FFFFFF]">
                    All Scales
                  </Link>
                </li>
                <li>
                  <Link
                    href="/products/pro-8-electrode"
                    className="transition-colors hover:text-[#FFFFFF]"
                  >
                    Pro 8-Electrode
                  </Link>
                </li>
                <li>
                  <Link
                    href="/products/handle-edition"
                    className="transition-colors hover:text-[#FFFFFF]"
                  >
                    Handle Edition
                  </Link>
                </li>
                <li>
                  <Link
                    href="/products/smart-food-scale"
                    className="transition-colors hover:text-[#FFFFFF]"
                  >
                    Smart Food Scale
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-[13px] font-medium text-[#FFFFFF]">Shop</h3>
              <ul className="mt-3.5 space-y-2.5 text-[13.5px] text-[#FFFFFF]/65">
                <li>
                  <Link
                    href="/shop?category=body"
                    className="transition-colors hover:text-[#FFFFFF]"
                  >
                    Body Composition
                  </Link>
                </li>
                <li>
                  <Link
                    href="/shop?category=nutrition"
                    className="transition-colors hover:text-[#FFFFFF]"
                  >
                    Nutrition Scales
                  </Link>
                </li>
                <li>
                  <Link href="/compare" className="transition-colors hover:text-[#FFFFFF]">
                    Compare Models
                  </Link>
                </li>
                <li>
                  <Link href="/checkout" className="transition-colors hover:text-[#FFFFFF]">
                    Checkout
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-[13px] font-medium text-[#FFFFFF]">Company</h3>
              <ul className="mt-3.5 space-y-2.5 text-[13.5px] text-[#FFFFFF]/65">
                {shell.menus.footer_company.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="transition-colors hover:text-[#FFFFFF]">
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href="/account" className="transition-colors hover:text-[#FFFFFF]">
                    My Account
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-[13px] font-medium text-[#FFFFFF]">Support</h3>
              <ul className="mt-3.5 space-y-2.5 text-[13.5px] text-[#FFFFFF]/65">
                <li>
                  <Link href="/track-order" className="transition-colors hover:text-[#FFFFFF]">
                    Track Order
                  </Link>
                </li>
                {shell.menus.footer_policies.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="transition-colors hover:text-[#FFFFFF]">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div
        className={`border-t border-[#4E4E4E]/60 ${
          hasStickyProductBar
            ? "pb-[calc(4.75rem+env(safe-area-inset-bottom))] md:pb-[env(safe-area-inset-bottom)]"
            : "pb-[env(safe-area-inset-bottom)]"
        }`}
      >
        <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-4 px-4 py-6 text-[12.5px] text-[#FFFFFF]/55 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <p>
            © {new Date().getFullYear()} {shell.config.storeName} — All rights reserved. Currency:{" "}
            {shell.config.currency}.
          </p>
          <div className="flex flex-wrap gap-6">
            {shell.menus.footer_policies.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="transition-colors hover:text-[#FFFFFF]"
              >
                {item.label}
              </Link>
            ))}
          </div>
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
          <HeaderBar shell={shell} />
          <main className="min-w-0 w-full flex-1">{children}</main>
          <FooterSection shell={shell} />
        </div>
      </CartProvider>
    </StorefrontMotionConfig>
  );
}
