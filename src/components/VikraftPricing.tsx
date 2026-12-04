import React from "react";
import { ArrowRight, CheckCircle2, MessageCircle, Sparkles } from "lucide-react";

export function ClinicPricingSection() {
  const plans = [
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
  ];

  return (
    <section id="pricing" className="mx-auto max-w-7xl px-4 py-16 sm:px-8">
      <div className="mb-10 max-w-2xl space-y-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FF7A3D]">
          <Sparkles className="h-3.5 w-3.5" />
          Transparent Plans
        </span>
        <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Simple Pricing. Start With a 7-Day Free Trial.
        </h2>
        <p className="text-sm leading-relaxed text-[#9CA3AF] sm:text-base">
          No hidden server fees. Every plan includes cloud hosting, daily backups, and live sync.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {plans.map((p) => (
          <div
            key={p.name}
            className={`flex flex-col justify-between rounded-3xl border p-7 transition hover:-translate-y-1 ${
              p.featured
                ? "border-[#7C3AED] bg-[#171821] shadow-2xl shadow-[#7C3AED]/15"
                : "border-[#2A2D3A] bg-[#171821]"
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-xl font-semibold text-white">{p.name}</h3>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                    p.featured
                      ? "bg-[#7C3AED] text-white"
                      : "border border-[#FF7A3D]/40 bg-[#FF7A3D]/15 text-[#FF7A3D]"
                  }`}
                >
                  {p.badge}
                </span>
              </div>

              <div className="mt-4 flex items-baseline gap-1.5">
                <span className="font-mono text-4xl font-extrabold text-white">{p.price}</span>
                <span className="text-sm font-semibold text-[#9CA3AF]">{p.period}</span>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-[#9CA3AF]">{p.desc}</p>

              <ul className="mt-6 space-y-3 border-t border-[#2A2D3A] pt-5 text-sm text-slate-200">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        p.featured ? "text-[#FF7A3D]" : "text-[#7C3AED]"
                      }`}
                    />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <a
              href={`https://wa.me/918818980001?text=${encodeURIComponent(p.waText)}`}
              target="_blank"
              rel="noopener noreferrer"
              className={`mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-bold text-white transition ${
                p.featured
                  ? "bg-[#7C3AED] shadow-lg shadow-[#7C3AED]/30 hover:bg-[#6D28D9]"
                  : "bg-[#FF7A3D] hover:brightness-110"
              }`}
            >
              <MessageCircle className="h-4 w-4" />
              {p.cta}
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}

export function AgencyPricingSection() {
  const packages = [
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
  ];

  return (
    <section id="pricing" className="mx-auto max-w-7xl px-4 py-16 sm:px-8">
      <div className="mb-10 max-w-2xl space-y-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FF7A3D]">
          <Sparkles className="h-3.5 w-3.5" />
          Engagement Packages
        </span>
        <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Clear Packages. Fast Execution.
        </h2>
        <p className="text-sm leading-relaxed text-[#9CA3AF] sm:text-base">
          Pick a starting package or message us directly for a tailored scope.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {packages.map((p) => (
          <div
            key={p.name}
            className={`flex flex-col justify-between rounded-3xl border p-7 transition hover:-translate-y-1 ${
              p.featured
                ? "border-[#7C3AED] bg-[#171821] shadow-2xl shadow-[#7C3AED]/15"
                : "border-[#2A2D3A] bg-[#171821]"
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-xl font-semibold text-white">{p.name}</h3>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                    p.featured
                      ? "bg-[#7C3AED] text-white"
                      : "border border-[#FF7A3D]/40 bg-[#FF7A3D]/15 text-[#FF7A3D]"
                  }`}
                >
                  {p.badge}
                </span>
              </div>

              <div className="mt-4 flex items-baseline gap-2">
                <span className="font-mono text-4xl font-extrabold text-white">{p.price}</span>
                <span className="text-sm font-semibold text-[#9CA3AF]">{p.period}</span>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-[#9CA3AF]">{p.desc}</p>

              <ul className="mt-6 space-y-3 border-t border-[#2A2D3A] pt-5 text-sm text-slate-200">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        p.featured ? "text-[#FF7A3D]" : "text-[#7C3AED]"
                      }`}
                    />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <a
              href={`https://wa.me/918818980001?text=${encodeURIComponent(p.waText)}`}
              target="_blank"
              rel="noopener noreferrer"
              className={`mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-bold text-white transition ${
                p.featured
                  ? "bg-[#7C3AED] shadow-lg shadow-[#7C3AED]/30 hover:bg-[#6D28D9]"
                  : "bg-[#FF7A3D] hover:brightness-110"
              }`}
            >
              <MessageCircle className="h-4 w-4" />
              Discuss on WhatsApp
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}
