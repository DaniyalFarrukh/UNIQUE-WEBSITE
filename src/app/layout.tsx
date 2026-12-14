import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { getPublicEnv } from "@/lib/env";
import { getPublicStoreConfig } from "@/lib/storefront/queries";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const siteUrl = getPublicEnv().NEXT_PUBLIC_SITE_URL;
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
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] antialiased">
        {children}
      </body>
    </html>
  );
}
