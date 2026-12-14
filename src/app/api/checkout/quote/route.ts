import { NextResponse } from "next/server";
import { quoteRequestSchema, resolveCheckoutQuote } from "@/lib/checkout/pricing";

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }

  const parsed = quoteRequestSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid cart items" },
      { status: 400 }
    );
  }

  try {
    const { quote, config } = await resolveCheckoutQuote(
      parsed.data.items,
      parsed.data.discountCode
    );
    return NextResponse.json({
      quote,
      paymentMethods: config.paymentMethods,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unable to calculate quote" },
      { status: 400 }
    );
  }
}
