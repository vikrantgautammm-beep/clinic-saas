import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getPracticeTemplate } from "@/lib/practice-templates";
import { hashPassword } from "@/lib/auth";
import {
  getSharedMasterWhatsAppConfig,
  syncSharedWhatsAppConfigToAllClinics,
} from "@/lib/whatsapp-routing";

const BRAND_COLORS: Record<string, string> = {
  GENERAL_CLINIC: "#0f766e",
  DENTAL: "#0369a1",
  VETERINARY: "#b45309",
  PHYSIO: "#6d28d9",
  DERMATOLOGY: "#be123c",
};

export async function GET() {
  try {
    // Auto-fill any clinics missing WhatsApp / Meta / AI keys from master (Dhwani) config
    await syncSharedWhatsAppConfigToAllClinics({ onlyMissing: true }).catch(() => {});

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
    return NextResponse.json({ clinics });
  } catch (error) {
    console.error("GET /api/clinics error:", error);
    return NextResponse.json({ error: "Failed to load clinics" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      name,
      practiceType = "GENERAL_CLINIC",
      phone = "",
      email = "",
      address = "",
      city = "",
      tagline = "",
      currency = "INR",
      planTier = "PRO",
      monthlyFee = 4999,
      doctorName,
      doctorSpecialty,
      whatsappNumber = "",
      adminEmail,
      adminPassword = "doctor123",
      setupStatus = "ACTIVE",
      trialDays = 0,
    } = body;

    if (!name || typeof name !== "string") {
      return NextResponse.json({ error: "Clinic name is required" }, { status: 400 });
    }

    const template = getPracticeTemplate(practiceType);
    const baseSlug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const slug = `${baseSlug || "clinic"}-${Math.floor(100 + Math.random() * 900)}`;
    const brandColor = BRAND_COLORS[template.type] || "#0f766e";

    const sharedWa = await getSharedMasterWhatsAppConfig().catch(() => null);

    const clinic = await prisma.clinic.create({
      data: {
        name: name.trim(),
        slug,
        practiceType: template.type,
        tagline: tagline || template.label,
        phone,
        email: email || adminEmail || "",
        address,
        city,
        currency,
        brandColor,
        monthlyFee: Number(monthlyFee) || 4999,
        planTier,
        setupStatus: setupStatus === "TRIAL" ? "TRIAL" : "ACTIVE",
        workingHoursJson: JSON.stringify({
          monSat: "09:30 AM - 08:00 PM",
          sunday: "10:00 AM - 02:00 PM",
          ...(setupStatus === "TRIAL" && Number(trialDays) > 0
            ? {
                trialEndsAt: (() => {
                  const d = new Date();
                  d.setDate(d.getDate() + Number(trialDays));
                  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
                })(),
              }
            : {}),
        }),
        doctors: {
          create: [
            {
              name: doctorName || `Dr. Lead ${template.practitionerLabel}`,
              specialty: doctorSpecialty || template.shortLabel,
              qualification: template.isVet
                ? "BVSc & AH"
                : template.isDental
                ? "BDS, MDS"
                : "MBBS, MD",
              consultationFee: template.defaultServices[0]?.price ?? 500,
              color: brandColor,
            },
          ],
        },
        services: {
          create: template.defaultServices,
        },
        agentConfig: {
          create: {
            agentName: `${name.trim()} AI Desk`,
            isEnabled: true,
            whatsappNumber: whatsappNumber || sharedWa?.whatsappNumber || phone,
            phoneNumberId: sharedWa?.phoneNumberId || "",
            whatsappAccessToken: sharedWa?.whatsappAccessToken || "",
            geminiApiKey: sharedWa?.geminiApiKey || "",
            providerMode: sharedWa?.providerMode || "SIMULATOR",
            tone: "WARM_PROFESSIONAL",
            welcomeMessage: `Namaste! Welcome to ${name.trim()}. How can I help you book an appointment or answer your questions today?`,
            systemPrompt: template.defaultSystemPrompt,
            faqJson: JSON.stringify(template.defaultFaqs),
            autoBookAppointments: true,
            autoSendReminders: true,
          },
        },
      },
      include: {
        agentConfig: true,
        doctors: true,
        services: true,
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

    const loginEmail = (
      adminEmail ||
      email ||
      `care@${slug.replace(/[^a-z0-9]/g, "")}.in`
    )
      .trim()
      .toLowerCase();

    const createdUser = await prisma.user.create({
      data: {
        email: loginEmail,
        passwordHash: hashPassword(String(adminPassword || "doctor123")),
        name: doctorName || `${name.trim()} Admin`,
        role: "CLINIC_ADMIN",
        clinicId: clinic.id,
        doctorId: clinic.doctors[0]?.id ?? null,
      },
      select: { id: true, email: true, name: true, role: true },
    });

    return NextResponse.json(
      {
        clinic,
        credentials: {
          email: createdUser.email,
          password: String(adminPassword || "doctor123"),
          portalPath: `/c/${clinic.slug}`,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/clinics error:", error);
    return NextResponse.json({ error: "Failed to create clinic" }, { status: 500 });
  }
}
