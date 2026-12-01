import React from "react";
import { LoginPortal } from "@/components/LoginPortal";
import { ensureDatabaseSeeded } from "@/lib/auto-seed";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  try {
    await ensureDatabaseSeeded();
  } catch {
    // Allow login UI to render gracefully even if DB isn't connected yet
  }
  const params = await searchParams;
  return <LoginPortal nextPath={params.next} />;
}
