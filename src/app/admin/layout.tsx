import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "Admin — Unique Scales",
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
