import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin/guard";
import { recordAdminAudit } from "@/lib/audit";

const settingsSchema = z.object({
  store_name: z.string().trim().min(1).max(120),
  support_email: z.string().trim().email(),
  support_phone: z.string().trim().max(40).default(""),
  owner_alert_email: z.string().trim().email().or(z.literal("")),
  currency: z.string().trim().min(3).max(6).default("PKR"),
  shipping_rates: z.array(
    z.object({
      id: z.string().min(1),
      label: z.string().min(1),
      amount: z.number().min(0),
      free_over: z.number().min(0).optional(),
      estimated_days: z.string().optional(),
    })
  ),
  payment_methods: z.object({
    cod: z.object({
      enabled: z.boolean(),
      label: z.string().min(1),
      instructions: z.string().default(""),
    }),
    bank_transfer: z.object({
      enabled: z.boolean(),
      label: z.string().min(1),
      instructions: z.string().default(""),
    }),
  }),
  ga4_measurement_id: z.string().trim().nullable().optional(),
  gsc_verification_token: z.string().trim().nullable().optional(),
});

const staffActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("add_staff"),
    email: z.string().trim().email(),
    full_name: z.string().trim().min(2).max(120),
    password: z.string().min(8).max(120),
    role: z.enum(["owner", "staff"]),
  }),
  z.object({
    action: z.literal("update_staff"),
    id: z.string().uuid(),
    role: z.enum(["owner", "staff"]),
    is_active: z.boolean(),
  }),
]);

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const [{ data: settings }, { data: staff }] = await Promise.all([
    auth.admin.from("store_settings").select("*").eq("id", 1).maybeSingle(),
    auth.admin
      .from("staff_users")
      .select("id, auth_user_id, email, full_name, role, is_active, created_at")
      .order("created_at", { ascending: true }),
  ]);

  return NextResponse.json({
    settings,
    staff: staff ?? [],
    currentRole: auth.session.role,
  });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminApi("owner");
  if (!auth.ok) return auth.response;

  const payload = await request.json().catch(() => null);
  const parsed = settingsSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid settings" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const { error } = await auth.admin
    .from("store_settings")
    .update({
      store_name: d.store_name,
      support_email: d.support_email,
      support_phone: d.support_phone,
      owner_alert_email: d.owner_alert_email,
      currency: d.currency.toUpperCase(),
      shipping_rates: d.shipping_rates,
      payment_methods: d.payment_methods,
      ga4_measurement_id: d.ga4_measurement_id || null,
      gsc_verification_token: d.gsc_verification_token || null,
    })
    .eq("id", 1);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await recordAdminAudit({
    actorUserId: auth.session.userId,
    action: "settings.update",
    entityType: "store_settings",
    entityId: "1",
    diff: { currency: d.currency, store_name: d.store_name },
  });

  return NextResponse.json({ ok: true });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi("owner");
  if (!auth.ok) return auth.response;

  const payload = await request.json().catch(() => null);
  const parsed = staffActionSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid staff request" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  if (d.action === "add_staff") {
    const emailLower = d.email.toLowerCase();
    const { data: listRes } = await auth.admin.auth.admin.listUsers();
    let user = listRes?.users.find((u) => u.email?.toLowerCase() === emailLower);

    if (!user) {
      const { data: created, error: createErr } =
        await auth.admin.auth.admin.createUser({
          email: emailLower,
          password: d.password,
          email_confirm: true,
        });
      if (createErr || !created.user) {
        return NextResponse.json(
          { error: createErr?.message || "Failed to create auth user" },
          { status: 400 }
        );
      }
      user = created.user;
    }

    const { error } = await auth.admin.from("staff_users").upsert(
      {
        auth_user_id: user.id,
        email: emailLower,
        full_name: d.full_name,
        role: d.role,
        is_active: true,
      },
      { onConflict: "auth_user_id" }
    );

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    await recordAdminAudit({
      actorUserId: auth.session.userId,
      action: "staff.add",
      entityType: "staff_users",
      entityId: user.id,
      diff: { email: emailLower, role: d.role },
    });

    return NextResponse.json({ ok: true }, { status: 201 });
  }

  if (d.action === "update_staff") {
    const { error } = await auth.admin
      .from("staff_users")
      .update({ role: d.role, is_active: d.is_active })
      .eq("id", d.id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    await recordAdminAudit({
      actorUserId: auth.session.userId,
      action: "staff.update",
      entityType: "staff_users",
      entityId: d.id,
      diff: { role: d.role, is_active: d.is_active },
    });

    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
}
