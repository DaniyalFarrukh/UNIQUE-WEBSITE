import type { Metadata } from "next";
import { TrackOrderClient } from "@/components/storefront/TrackOrderClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Track Order — Unique Scales",
  robots: { index: false, follow: false },
};

export default async function TrackOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  const { order } = await searchParams;
  return <TrackOrderClient initialOrder={order || ""} />;
}
