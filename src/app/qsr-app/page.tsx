import React from "react";
import { QsrWorkspace } from "@/components/qsr/QsrWorkspace";
import type { QsrView } from "@/components/qsr/QsrTypes";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "VIKRAFT QSR OS — Live Kiosk, POS, KDS & Pickup TV Software",
  description:
    "Full working QSR software: Self-Ordering Touch Kiosk, Cashier POS Counter, Kitchen Display System (KDS), Live Pickup TV Board, and Manager Admin.",
  alternates: { canonical: "/qsr-app" },
};

const VALID_VIEWS: QsrView[] = ["kiosk", "pos", "kds", "tv", "admin"];

export default async function QsrAppPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string; demo?: string }>;
}) {
  const params = await searchParams;
  const rawView = (params.view || "kiosk") as QsrView;
  const initialView: QsrView = VALID_VIEWS.includes(rawView) ? rawView : "kiosk";
  const autoDemo = params.demo === "1" || Boolean(params.view);

  return <QsrWorkspace initialView={initialView} autoDemo={autoDemo} />;
}
