import React from "react";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";
import { ClinicPortalShell } from "@/components/ClinicPortalShell";
import type { ClinicDetail } from "@/types/clinic";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const clinic = await prisma.clinic.findUnique({
    where: { slug },
    select: { name: true, tagline: true },
  });
  if (!clinic) {
    return { title: "Clinic Portal" };
  }
  return {
    title: `${clinic.name} — Practice Portal`,
    description: clinic.tagline || `${clinic.name} Operations & AI Reception`,
    manifest: `/api/clinics/${slug}/manifest`,
    robots: { index: false, follow: false },
  };
}

export default async function ClinicPortalPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const session = await getCurrentSession();

  if (!session) {
    redirect(`/login?next=/c/${slug}`);
  }

  const clinic = await prisma.clinic.findUnique({
    where: { slug },
    include: {
      users: {
        select: { id: true, name: true, email: true, role: true, doctorId: true },
        orderBy: { createdAt: "asc" },
      },
      doctors: { orderBy: { createdAt: "asc" } },
      services: { orderBy: { price: "asc" } },
      agentConfig: true,
      patients: { orderBy: { createdAt: "desc" } },
      appointments: {
        orderBy: { scheduledAt: "asc" },
        include: {
          patient: true,
          doctor: true,
          service: true,
        },
      },
      invoices: {
        orderBy: { issuedAt: "desc" },
        include: {
          patient: true,
        },
      },
      threads: {
        orderBy: { lastMessageAt: "desc" },
        include: {
          patient: true,
          messages: { orderBy: { createdAt: "asc" } },
        },
      },
    },
  });

  if (!clinic) {
    notFound();
  }

  // Strict tenant isolation: non-Agency users can only open their own clinic!
  if (session.role !== "AGENCY_ADMIN" && session.clinicId !== clinic.id) {
    if (session.clinic?.slug) {
      redirect(`/c/${session.clinic.slug}`);
    }
    redirect("/login");
  }

  const serializedClinic = JSON.parse(JSON.stringify(clinic)) as ClinicDetail;
  if (session.role === "RECEPTIONIST" && serializedClinic.agentConfig) {
    serializedClinic.agentConfig.whatsappAccessToken = "";
    serializedClinic.agentConfig.geminiApiKey = "";
  }

  return (
    <ClinicPortalShell initialClinic={serializedClinic} currentUser={session} />
  );
}
