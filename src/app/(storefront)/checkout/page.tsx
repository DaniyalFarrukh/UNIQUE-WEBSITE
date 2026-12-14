import type { Metadata } from "next";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getPublicStoreConfig } from "@/lib/storefront/queries";
import { CheckoutClient } from "@/components/storefront/CheckoutClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout — Unique Scales",
  robots: { index: false, follow: false },
};

export default async function CheckoutPage() {
  const config = await getPublicStoreConfig();

  let userEmail = "";
  let customer: {
    email: string;
    full_name: string;
    phone: string;
    default_address: Record<string, string> | null;
  } | null = null;

  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    userEmail = user?.email || "";

    if (user) {
      const { data } = await supabase
        .from("customers")
        .select("email, full_name, phone, default_address")
        .eq("auth_user_id", user.id)
        .maybeSingle();
      customer = data;
    }
  } catch {
    // Allow guest checkout view to render cleanly when auth/DB env is not configured
  }

  return (
    <CheckoutClient
      initialEmail={customer?.email || userEmail}
      initialName={customer?.full_name || ""}
      initialPhone={customer?.phone || ""}
      initialAddress={customer?.default_address ?? null}
      paymentMethods={config.paymentMethods}
      currency={config.currency}
    />
  );
}
