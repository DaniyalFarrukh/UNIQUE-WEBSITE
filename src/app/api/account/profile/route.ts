import { NextResponse } from "next/server";
import { z } from "zod";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { shippingAddressSchema } from "@/lib/checkout/pricing";

const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(120),
  phone: z.string().trim().max(30).default(""),
  defaultAddress: shippingAddressSchema.optional().nullable(),
});

export async function GET() {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [{ data: customer }, { data: orders }] = await Promise.all([
      supabase
        .from("customers")
        .select("id, email, full_name, phone, default_address")
        .eq("auth_user_id", user.id)
        .maybeSingle(),
      supabase
        .from("orders")
        .select(
          "id, order_number, payment_method, payment_status, fulfilment_status, tracking_number, total, currency, status, created_at, order_items(id, title_snapshot, variant_snapshot, quantity, line_total)"
        )
        .order("created_at", { ascending: false }),
    ]);

    return NextResponse.json({
      user: { id: user.id, email: user.email },
      customer,
      orders: orders ?? [],
    });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

export async function PUT(request: Request) {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }

  const parsed = profileUpdateSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid profile data" },
      { status: 400 }
    );
  }

  const { data: existing } = await supabase
    .from("customers")
    .select("id")
    .eq("auth_user_id", user.id)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase
      .from("customers")
      .update({
        full_name: parsed.data.fullName,
        phone: parsed.data.phone,
        default_address: parsed.data.defaultAddress ?? null,
      })
      .eq("id", existing.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
  } else {
    const { error } = await supabase.from("customers").insert({
      auth_user_id: user.id,
      email: user.email.toLowerCase(),
      full_name: parsed.data.fullName,
      phone: parsed.data.phone,
      default_address: parsed.data.defaultAddress ?? null,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
  }

  return NextResponse.json({ message: "Profile saved." });
}
