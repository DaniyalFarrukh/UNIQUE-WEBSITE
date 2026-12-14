import React from "react";
import Script from "next/script";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { getStorefrontShellData } from "@/lib/storefront/queries";

export const dynamic = "force-dynamic";

export default async function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const shell = await getStorefrontShellData();
  const ga4Id = shell.config.ga4MeasurementId;

  return (
    <StorefrontShell shell={shell}>
      {ga4Id && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4Id)}`}
            strategy="afterInteractive"
          />
          <Script id="ga4-init" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', ${JSON.stringify(
              ga4Id
            )});`}
          </Script>
        </>
      )}
      {children}
    </StorefrontShell>
  );
}
