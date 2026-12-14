import type { Metadata } from "next";
import React from "react";
import { requireStaffSession } from "@/lib/auth";
import { getPublicStoreConfig } from "@/lib/storefront/queries";
import { AdminQueryProvider } from "@/components/admin/AdminQueryProvider";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin — Unique Scales",
  robots: { index: false, follow: false },
};

export default async function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [session, config] = await Promise.all([
    requireStaffSession(),
    getPublicStoreConfig(),
  ]);

  return (
    <AdminQueryProvider>
      <AdminShell session={session} storeName={config.storeName}>
        {children}
      </AdminShell>
    </AdminQueryProvider>
  );
}
