import React from "react";
import { LoginPortal } from "@/components/LoginPortal";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  return <LoginPortal nextPath={params.next} />;
}
