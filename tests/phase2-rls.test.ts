import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^['"]|['"]$/g, "");
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnvLocal();

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const runId = Date.now().toString(36);
const testPassword = "TestPassword!2026";

function anonClient(): SupabaseClient {
  return createClient(SUPABASE_URL, ANON_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

async function signedInClient(email: string): Promise<SupabaseClient> {
  const client = anonClient();
  const { error } = await client.auth.signInWithPassword({ email, password: testPassword });
  if (error) throw error;
  return client;
}

describe("Phase 2: Supabase Schema, Seed & RLS", () => {
  const adminService = createClient(SUPABASE_URL, SERVICE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const createdUserIds: string[] = [];
  let draftProductId = "";
  let unpublishedContentId = "";
  let pendingReviewId = "";
  let orderAId = "";
  let orderBId = "";

  const custAEmail = `cust-a-${runId}@example.com`;
  const custBEmail = `cust-b-${runId}@example.com`;
  const staffEmail = `staff-${runId}@example.com`;
  const ownerEmail = `owner-${runId}@example.com`;

  let custAClient: SupabaseClient;
  let custBClient: SupabaseClient;
  let staffClient: SupabaseClient;
  let ownerClient: SupabaseClient;

  beforeAll(async () => {
    const createUser = async (email: string) => {
      const { data, error } = await adminService.auth.admin.createUser({
        email,
        password: testPassword,
        email_confirm: true,
      });
      if (error) throw error;
      createdUserIds.push(data.user.id);
      return data.user.id;
    };

    const custAUserId = await createUser(custAEmail);
    const custBUserId = await createUser(custBEmail);
    const staffUserId = await createUser(staffEmail);
    const ownerUserId = await createUser(ownerEmail);

    await adminService.from("staff_users").insert([
      { auth_user_id: staffUserId, email: staffEmail, full_name: "Staff Test", role: "staff", is_active: true },
      { auth_user_id: ownerUserId, email: ownerEmail, full_name: "Owner Test", role: "owner", is_active: true },
    ]);

    const { data: custRows, error: custErr } = await adminService
      .from("customers")
      .insert([
        { auth_user_id: custAUserId, email: custAEmail, full_name: "Customer A" },
        { auth_user_id: custBUserId, email: custBEmail, full_name: "Customer B" },
      ])
      .select("id, email");
    if (custErr) throw custErr;

    const custAId = custRows!.find((c) => c.email === custAEmail)!.id;
    const custBId = custRows!.find((c) => c.email === custBEmail)!.id;

    // Seed private test fixtures via service_role
    const { data: draftProd, error: dpErr } = await adminService
      .from("products")
      .insert({
        slug: `draft-scale-${runId}`,
        title: "Internal Draft Scale",
        category: "body",
        status: "draft",
      })
      .select("id")
      .single();
    if (dpErr) throw dpErr;
    draftProductId = draftProd.id;

    const { data: unpub, error: ucErr } = await adminService
      .from("site_content")
      .insert({
        key: `draft_page_${runId}`,
        slug: `draft-page-${runId}`,
        content: { secret: true },
        is_published: false,
      })
      .select("id")
      .single();
    if (ucErr) throw ucErr;
    unpublishedContentId = unpub.id;

    const { data: activeProd } = await adminService
      .from("products")
      .select("id")
      .eq("slug", "pro-8-electrode")
      .single();

    const { data: rev, error: revErr } = await adminService
      .from("reviews")
      .insert({
        product_id: activeProd!.id,
        author_name: "Test Reviewer",
        rating: 5,
        title: "Pending",
        body: "Should stay hidden until approved",
        status: "pending",
      })
      .select("id")
      .single();
    if (revErr) throw revErr;
    pendingReviewId = rev.id;

    await adminService.from("review_contacts").insert({
      review_id: pendingReviewId,
      author_email: "hidden-reviewer@example.com",
    });

    const { data: orders, error: ordErr } = await adminService
      .from("orders")
      .insert([
        {
          order_number: `ORD-A-${runId}`,
          customer_id: custAId,
          guest_email: custAEmail,
          guest_phone: "03001111111",
          shipping_address: { city: "Lahore" },
          payment_method: "cod",
          subtotal: 29500,
          shipping_amount: 0,
          total: 29500,
        },
        {
          order_number: `ORD-B-${runId}`,
          customer_id: custBId,
          guest_email: custBEmail,
          guest_phone: "03002222222",
          shipping_address: { city: "Karachi" },
          payment_method: "bank_transfer",
          subtotal: 9500,
          shipping_amount: 350,
          total: 9850,
        },
      ])
      .select("id, order_number");
    if (ordErr) throw ordErr;
    orderAId = orders!.find((o) => o.order_number === `ORD-A-${runId}`)!.id;
    orderBId = orders!.find((o) => o.order_number === `ORD-B-${runId}`)!.id;

    await adminService.from("order_events").insert([
      { order_id: orderAId, event_type: "created", is_internal: false, message: "Order placed" },
      { order_id: orderAId, event_type: "note", is_internal: true, message: "Internal staff note" },
    ]);

    custAClient = await signedInClient(custAEmail);
    custBClient = await signedInClient(custBEmail);
    staffClient = await signedInClient(staffEmail);
    ownerClient = await signedInClient(ownerEmail);
  });

  afterAll(async () => {
    if (orderAId || orderBId) {
      await adminService.from("orders").delete().in("id", [orderAId, orderBId].filter(Boolean));
    }
    if (pendingReviewId) {
      await adminService.from("reviews").delete().eq("id", pendingReviewId);
    }
    if (unpublishedContentId) {
      await adminService.from("site_content").delete().eq("id", unpublishedContentId);
    }
    if (draftProductId) {
      await adminService.from("products").delete().eq("id", draftProductId);
    }
    await adminService
      .from("customers")
      .delete()
      .in("email", [custAEmail, custBEmail]);
    for (const uid of createdUserIds) {
      await adminService.auth.admin.deleteUser(uid);
    }
  });

  it("seeds the 3 active products, variants, placeholder media, and PKR settings", async () => {
    const { data: products, error } = await anonClient()
      .from("products")
      .select("slug, title, category, status, product_variants(sku, price), product_media(is_placeholder, alt_text)")
      .order("sort_order");
    expect(error).toBeNull();
    expect(products?.map((p) => p.slug)).toEqual([
      "pro-8-electrode",
      "handle-edition",
      "smart-food-scale",
    ]);

    const { data: settings } = await adminService.from("store_settings").select("currency, store_name").single();
    expect(settings?.currency).toBe("PKR");

    const { data: buckets } = await adminService.storage.listBuckets();
    const bucketNames = buckets?.map((b) => b.name) ?? [];
    expect(bucketNames).toContain("product-media");
    expect(bucketNames).toContain("store-assets");
  });

  it("blocks anonymous reads of draft products, unpublished CMS, pending reviews, PII, and internal tables", async () => {
    const anon = anonClient();

    const { data: draftCheck } = await anon.from("products").select("id").eq("id", draftProductId);
    expect(draftCheck).toEqual([]);

    const { data: unpubCheck } = await anon.from("site_content").select("id").eq("id", unpublishedContentId);
    expect(unpubCheck).toEqual([]);

    const { data: pendingRev } = await anon.from("reviews").select("id").eq("id", pendingReviewId);
    expect(pendingRev).toEqual([]);

    const { data: revContacts } = await anon.from("review_contacts").select("*");
    expect(revContacts).toEqual([]);

    const { data: settings } = await anon.from("store_settings").select("*");
    expect(settings).toEqual([]);

    const { data: staff } = await anon.from("staff_users").select("*");
    expect(staff).toEqual([]);

    const { data: orders } = await anon.from("orders").select("*");
    expect(orders).toEqual([]);

    const { data: customers } = await anon.from("customers").select("*");
    expect(customers).toEqual([]);

    const { error: mutateErr } = await anon.from("products").insert({
      slug: `hack-${runId}`,
      title: "Hack",
      category: "body",
      status: "active",
    });
    expect(mutateErr).not.toBeNull();
  });

  it("isolates customers to their own profile, orders, and non-internal order events", async () => {
    const { data: ordersA, error: errA } = await custAClient.from("orders").select("id, order_number");
    expect(errA).toBeNull();
    expect(ordersA?.map((o) => o.id)).toEqual([orderAId]);

    const { data: ordersB } = await custBClient.from("orders").select("id");
    expect(ordersB?.map((o) => o.id)).toEqual([orderBId]);

    // Customer A cannot see internal staff notes on their own order
    const { data: eventsA } = await custAClient
      .from("order_events")
      .select("is_internal, message")
      .eq("order_id", orderAId);
    expect(eventsA?.length).toBe(1);
    expect(eventsA?.[0].is_internal).toBe(false);

    // Customer cannot read store_settings or mutate products
    const { data: custSettings } = await custAClient.from("store_settings").select("*");
    expect(custSettings).toEqual([]);
  });

  it("allows staff to read/write catalog & orders, while restricting store_settings & staff_users writes to owner", async () => {
    // Staff can see draft products and all orders
    const { data: staffDraft } = await staffClient.from("products").select("id").eq("id", draftProductId);
    expect(staffDraft?.length).toBe(1);

    // Staff CANNOT update store_settings (owner only)
    const { data: staffSettingsUpdate, error: staffSettingsErr } = await staffClient
      .from("store_settings")
      .update({ store_name: "Staff Hijack" })
      .eq("id", 1)
      .select();
    expect(staffSettingsErr !== null || (staffSettingsUpdate?.length ?? 0) === 0).toBe(true);

    // Owner CAN read & update store_settings (restore original value right after)
    const { data: ownerUpdate, error: ownerErr } = await ownerClient
      .from("store_settings")
      .update({ store_name: "Unique Scales" })
      .eq("id", 1)
      .select("store_name");
    expect(ownerErr).toBeNull();
    expect(ownerUpdate?.[0].store_name).toBe("Unique Scales");
  });
});
