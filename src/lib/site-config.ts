import { unstable_noStore as noStore } from "next/cache";
import { prisma } from "@/lib/prisma";

export interface PricingCardConfig {
  name: string;
  price: string;
  period: string;
  badge: string;
  featured: boolean;
  desc: string;
  features: string[];
  cta?: string;
  waText: string;
}

export interface VikraftSiteConfig {
  contactPhone: string;
  whatsappDigits: string;
  topBarText: string;
  announcementBanner: string;

  agencyBadge: string;
  agencyHeroSubtitle: string;
  agencyCtaTitle: string;
  agencyCtaSubtitle: string;
  agencyPackages: PricingCardConfig[];

  clinicBadge: string;
  trialBadge: string;
  clinicHeroSubtitle: string;
  clinicPlans: PricingCardConfig[];
}

export const DEFAULT_SITE_CONFIG: VikraftSiteConfig = {
  contactPhone: "+91 88189 80001",
  whatsappDigits: "918818980001",
  topBarText: "Custom Software, Websites & AI Automation:",
  announcementBanner: "",

  agencyBadge: "VIKRAFT · Software, Websites & AI Studio",
  agencyHeroSubtitle:
    "We craft fast, modern software, branded websites, and 24/7 WhatsApp AI systems — designed cleanly and built to scale your operations effortlessly.",
  agencyCtaTitle: "Ready to Build Something Great?",
  agencyCtaSubtitle:
    "Let's talk about your website, custom software, or clinic setup. Reach us directly on WhatsApp or call.",
  agencyPackages: [
    {
      name: "Branded Website",
      price: "₹14,999",
      period: "onwards",
      badge: "5–7 Days Delivery",
      featured: false,
      desc: "High-converting modern website with Dark/Light mode and WhatsApp lead capture.",
      features: [
        "Custom Design Around Your Brand Kit",
        "Interactive Sections & Mobile-First UI",
        "SEO-Ready + Custom Domain Setup",
        "Direct WhatsApp & Call Integration",
      ],
      waText: "Hi VIKRAFT, I want to get a Branded Website built (₹14,999 onwards).",
    },
    {
      name: "Custom SaaS / Portal",
      price: "₹34,999",
      period: "onwards",
      badge: "Most Popular",
      featured: true,
      desc: "Full-stack business software with database, role logins, billing & dashboards.",
      features: [
        "Admin, Staff & Client Role Dashboards",
        "PostgreSQL Database + Daily Backups",
        "Automated Invoicing & A4 PDF Print",
        "7–14 Days Rapid MVP Launch",
      ],
      waText: "Hi VIKRAFT, I want to discuss a Custom SaaS / Web Portal project.",
    },
    {
      name: "AI + Desktop Suite",
      price: "Custom",
      period: "quote",
      badge: "Full Automation",
      featured: false,
      desc: "24/7 Hinglish WhatsApp AI bot + Windows (.exe) desktop software synced to cloud.",
      features: [
        "Meta WhatsApp Cloud API + AI Setup",
        "Auto Booking, Reminders & CRM Sync",
        "Signed Windows Desktop App (.exe)",
        "Dedicated Developer Support",
      ],
      waText: "Hi VIKRAFT, I want a custom quote for WhatsApp AI + Desktop Software.",
    },
  ],

  clinicBadge: "Built for Doctors, Dentists, Vets & Polyclinics",
  trialBadge: "7-Day Free Trial",
  clinicHeroSubtitle:
    "Modern software and digital clinical tools to simplify your practice — 30-second walk-in bookings, OPD token queues, vitals & 1-click Rx, 1-page A4 Bill + Rx, and Hinglish WhatsApp AI.",
  clinicPlans: [
    {
      name: "Starter Clinic",
      price: "₹1,999",
      period: "/ month",
      badge: "7-Day Free Trial",
      featured: false,
      desc: "Everything a single-doctor clinic needs for fast OPD, Rx, and A4 billing.",
      features: [
        "30-Sec Quick Walk-In & Token Queue",
        "Vitals, Notes & 1-Click Rx Templates",
        "1-Page Combined A4 Bill + Rx Print",
        "Doctor + Front-Desk Staff Role Logins",
        "Web, Mobile & Windows Desktop (.exe)",
      ],
      cta: "Start 7-Day Free Trial",
      waText: "Hi, I want to start the 7-Day Free Trial for VIKRAFT Starter Clinic plan.",
    },
    {
      name: "Pro + WhatsApp AI",
      price: "₹3,499",
      period: "/ month",
      badge: "Most Popular",
      featured: true,
      desc: "Full clinic automation with our 24/7 Hinglish WhatsApp AI receptionist.",
      features: [
        "Everything in Starter Clinic",
        "24/7 Hinglish & English WhatsApp AI",
        "Auto Slot Booking, Cancel & Reschedule",
        "1-Click & Auto 15-Min Leave-Home Alerts",
        "AI Patient Profile Intake (Age, Blood Group, Allergies)",
      ],
      cta: "Start 7-Day Free Trial",
      waText: "Hi, I want to start the 7-Day Free Trial for VIKRAFT Pro + WhatsApp AI plan.",
    },
    {
      name: "Multi-Doctor Polyclinic",
      price: "₹5,999",
      period: "/ month",
      badge: "Polyclinics & Hospitals",
      featured: false,
      desc: "Built for multi-specialist clinics, dental studios, and busy polyclinics.",
      features: [
        "Multiple Doctors & Scoped Schedules",
        "Custom Clinic Letterhead & Branding",
        "Dedicated WhatsApp AI & Cloud Backups",
        "Priority Setup & Staff Training",
        "Windows (.exe) Setup on All Reception PCs",
      ],
      cta: "Book Polyclinic Demo",
      waText: "Hi, I want a demo for the VIKRAFT Multi-Doctor Polyclinic plan.",
    },
  ],
};

export function mergeSiteConfig(partial: Partial<VikraftSiteConfig>): VikraftSiteConfig {
  return {
    ...DEFAULT_SITE_CONFIG,
    ...partial,
    agencyPackages:
      Array.isArray(partial.agencyPackages) && partial.agencyPackages.length > 0
        ? partial.agencyPackages
        : DEFAULT_SITE_CONFIG.agencyPackages,
    clinicPlans:
      Array.isArray(partial.clinicPlans) && partial.clinicPlans.length > 0
        ? partial.clinicPlans
        : DEFAULT_SITE_CONFIG.clinicPlans,
  };
}

export async function getSiteConfig(): Promise<VikraftSiteConfig> {
  noStore();
  try {
    const row = await prisma.siteConfig.findUnique({ where: { id: "default" } });
    if (!row) return DEFAULT_SITE_CONFIG;
    const parsed = JSON.parse(row.configJson || "{}") as Partial<VikraftSiteConfig>;
    return mergeSiteConfig(parsed);
  } catch {
    return DEFAULT_SITE_CONFIG;
  }
}
