import type { Metadata } from "next";
import { AccountClient } from "@/components/storefront/AccountClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Customer Account — Unique Scales",
  robots: { index: false, follow: false },
};

export default function AccountPage() {
  return <AccountClient />;
}
