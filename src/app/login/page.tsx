import React from "react";
import { LoginPortal } from "@/components/LoginPortal";
import { ensureDatabaseSeeded } from "@/lib/auto-seed";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Portal Sign In | VIKRAFT",
  description:
    "Sign in to your VIKRAFT workspace — Clinic Suite, custom SaaS portals, WhatsApp AI Studio, and client dashboards.",
  alternates: { canonical: "/login" },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; demo?: string }>;
}) {
  try {
    await ensureDatabaseSeeded();
  } catch {
    // Graceful render even if DB isn't reachable
  }
  const params = await searchParams;
  return (
    <LoginPortal
      nextPath={params.next}
      initialShowDemo={params.demo === "1"}
    />
  );
}
