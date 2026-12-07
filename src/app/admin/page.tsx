import React from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";
import { AgencyAdminPortal } from "@/components/AgencyAdminPortal";
import type { ClinicSummary } from "@/types/clinic";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Agency Admin Console | VIKRAFT",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const session = await getCurrentSession();

  if (!session || session.role !== "AGENCY_ADMIN") {
    redirect("/admin/login");
  }

  const clinics = await prisma.clinic.findMany({
    orderBy: { createdAt: "asc" },
    include: {
      agentConfig: true,
      users: {
        select: { id: true, name: true, email: true, role: true, doctorId: true },
      },
      _count: {
        select: {
          doctors: true,
          patients: true,
          appointments: true,
          invoices: true,
          threads: true,
        },
      },
    },
  });

  const serialized = JSON.parse(JSON.stringify(clinics)) as ClinicSummary[];

  return <AgencyAdminPortal initialClinics={serialized} currentUser={session} />;
}
