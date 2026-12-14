import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const reviewSchema = z.object({
  productId: z.string().uuid("Invalid product"),
  authorName: z.string().trim().min(2, "Name is required").max(100),
  authorEmail: z.string().trim().email("Enter a valid email").max(200),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().min(2, "Review title is required").max(160),
  body: z.string().trim().min(10, "Review must be at least 10 characters").max(2000),
});

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);
  const limit = checkRateLimit(`review:${ip}`, 3, 120_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many submissions. Please wait a couple of minutes." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }

  const parsed = reviewSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid review submission" },
      { status: 400 }
    );
  }

  const admin = createAdminSupabaseClient();

  // Only allow reviews on active products
  const { data: product } = await admin
    .from("products")
    .select("id")
    .eq("id", parsed.data.productId)
    .eq("status", "active")
    .maybeSingle();

  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const { data: review, error: insertErr } = await admin
    .from("reviews")
    .insert({
      product_id: product.id,
      author_name: parsed.data.authorName,
      rating: parsed.data.rating,
      title: parsed.data.title,
      body: parsed.data.body,
      status: "pending",
      verified_purchase: false,
    })
    .select("id")
    .single();

  if (insertErr || !review) {
    return NextResponse.json(
      { error: "Unable to save review right now." },
      { status: 500 }
    );
  }

  const { error: contactErr } = await admin.from("review_contacts").insert({
    review_id: review.id,
    author_email: parsed.data.authorEmail.toLowerCase(),
  });

  if (contactErr) {
    await admin.from("reviews").delete().eq("id", review.id);
    return NextResponse.json(
      { error: "Unable to save review right now." },
      { status: 500 }
    );
  }

  return NextResponse.json(
    { message: "Thank you. Your review has been submitted for moderation." },
    { status: 201 }
  );
}
