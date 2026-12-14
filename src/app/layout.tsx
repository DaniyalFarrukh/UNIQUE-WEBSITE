import type { Metadata, Viewport } from "next";
import { getPublicStoreConfig } from "@/lib/storefront/queries";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#FFFFFF",
};

export async function generateMetadata(): Promise<Metadata> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  let gscToken: string | null = null;
  try {
    const cfg = await getPublicStoreConfig();
    gscToken = cfg.gscVerificationToken;
  } catch {
    // Allow build without live DB if needed
  }

  return {
    metadataBase: new URL(siteUrl),
    title: "Unique Scales — Smart Body & Nutrition Scales",
    description:
      "Precision smart body composition and nutrition scales. Works with the Unique Health app. Not a medical device. Readings are estimates.",
    verification: gscToken ? { google: gscToken } : undefined,
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] antialiased">
        {children}
      </body>
    </html>
  );
}
