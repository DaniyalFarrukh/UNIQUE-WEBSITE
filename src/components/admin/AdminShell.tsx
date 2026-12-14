"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  FileText,
  Home,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  Percent,
  Search,
  Settings,
  ShoppingCart,
  Users,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { StaffSession } from "@/lib/auth";

const NAV_ITEMS = [
  { href: "/admin", label: "Home", icon: Home },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/discounts", label: "Discounts", icon: Percent },
  { href: "/admin/content", label: "Content", icon: FileText },
  { href: "/admin/reviews", label: "Reviews", icon: MessageSquare },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

interface SearchResult {
  orders: Array<{ id: string; order_number: string; guest_email: string }>;
  products: Array<{ id: string; title: string; slug: string }>;
  customers: Array<{ id: string; full_name: string; email: string }>;
}

export function AdminShell({
  session,
  storeName,
  children,
}: {
  session: StaffSession;
  storeName: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult | null>(null);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setResults(null);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/admin/search?q=${encodeURIComponent(q)}`);
        if (res.ok) setResults(await res.json());
      } catch {
        // Ignore transient search errors
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [query]);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  };

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  const navContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="mb-4 flex items-center justify-between px-2">
          <Link href="/admin" className="text-base font-semibold text-[var(--admin-ink)]">
            {storeName} Admin
          </Link>
          <span className="rounded bg-[var(--admin-border)] px-2 py-0.5 text-xs font-medium capitalize text-[var(--admin-ink)]">
            {session.role}
          </span>
        </div>

        <nav aria-label="Admin navigation" className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm transition-colors ${
                  active
                    ? "bg-[var(--bg-surface)] font-medium text-[var(--admin-ink)] shadow-xs"
                    : "text-[var(--text-secondary)] hover:bg-[#E7E9EC] hover:text-[var(--admin-ink)]"
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    active ? "text-[var(--color-brand)]" : "text-[var(--text-muted)]"
                  }`}
                  strokeWidth={1.5}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-[var(--admin-border)] pt-4 text-xs text-[var(--text-secondary)]">
        <p className="truncate font-medium text-[var(--admin-ink)]">{session.fullName || session.email}</p>
        <p className="truncate text-[var(--text-muted)]">{session.email}</p>
        <div className="mt-3 flex items-center justify-between gap-2">
          <Link href="/" className="text-[var(--color-brand)] hover:underline">
            View store
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1 text-[var(--text-secondary)] hover:text-[var(--admin-ink)]"
          >
            <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Sign out</span>
          </button>
        </div>
      </div>
    </div>
  );

  const hasResults =
    results &&
    (results.orders.length > 0 ||
      results.products.length > 0 ||
      results.customers.length > 0);

  return (
    <div className="flex min-h-screen w-full overflow-x-clip bg-[var(--admin-canvas)] text-[var(--admin-ink)]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-60 shrink-0 border-r border-[var(--admin-border)] bg-[var(--admin-sidebar)] lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{navContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[var(--color-brand-navy)]/40"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 h-full w-64 bg-[var(--admin-sidebar)] shadow-xl">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close admin navigation"
              className="absolute right-3 top-3 rounded p-1.5 text-[var(--text-secondary)]"
            >
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>
            {navContent}
          </aside>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-[var(--admin-border)] bg-[var(--bg-surface)] px-4 sm:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin navigation"
              className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--admin-canvas)] lg:hidden"
            >
              <Menu className="h-5 w-5" strokeWidth={1.5} />
            </button>

            <div className="relative w-full max-w-md">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                strokeWidth={1.5}
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search orders, products, customers"
                aria-label="Search admin"
                className="w-full rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)] py-1.5 pl-9 pr-3 text-sm text-[var(--admin-ink)] placeholder:text-[var(--text-muted)] focus:border-[var(--color-brand)] focus:bg-[var(--bg-surface)] focus:outline-none"
              />

              {results && query.trim().length >= 2 && (
                <div className="absolute left-0 right-0 top-full z-40 mt-1.5 max-h-80 overflow-y-auto rounded-xl border border-[var(--admin-border)] bg-[var(--bg-surface)] p-3 shadow-lg">
                  {!hasResults ? (
                    <p className="text-xs text-[var(--text-muted)]">No matching records.</p>
                  ) : (
                    <div className="space-y-3 text-xs">
                      {results.orders.length > 0 && (
                        <div>
                          <p className="font-medium text-[var(--text-muted)]">Orders</p>
                          <ul className="mt-1 space-y-1">
                            {results.orders.map((o) => (
                              <li key={o.id}>
                                <Link
                                  href={`/admin/orders/${o.id}`}
                                  onClick={() => setQuery("")}
                                  className="block rounded px-2 py-1 hover:bg-[var(--admin-canvas)]"
                                >
                                  <span className="font-medium text-[var(--admin-ink)]">
                                    {o.order_number}
                                  </span>{" "}
                                  <span className="text-[var(--text-muted)]">({o.guest_email})</span>
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {results.products.length > 0 && (
                        <div>
                          <p className="font-medium text-[var(--text-muted)]">Products</p>
                          <ul className="mt-1 space-y-1">
                            {results.products.map((p) => (
                              <li key={p.id}>
                                <Link
                                  href={`/admin/products/${p.id}`}
                                  onClick={() => setQuery("")}
                                  className="block rounded px-2 py-1 font-medium text-[var(--admin-ink)] hover:bg-[var(--admin-canvas)]"
                                >
                                  {p.title}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {results.customers.length > 0 && (
                        <div>
                          <p className="font-medium text-[var(--text-muted)]">Customers</p>
                          <ul className="mt-1 space-y-1">
                            {results.customers.map((c) => (
                              <li key={c.id}>
                                <Link
                                  href={`/admin/customers/${c.id}`}
                                  onClick={() => setQuery("")}
                                  className="block rounded px-2 py-1 hover:bg-[var(--admin-canvas)]"
                                >
                                  <span className="font-medium text-[var(--admin-ink)]">
                                    {c.full_name || c.email}
                                  </span>{" "}
                                  <span className="text-[var(--text-muted)]">{c.email}</span>
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
