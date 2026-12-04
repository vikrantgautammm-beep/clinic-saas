import React from "react";
import { ArrowRight, CheckCircle2, MessageCircle, Sparkles } from "lucide-react";
import { DEFAULT_SITE_CONFIG, type PricingCardConfig } from "@/lib/site-config";

export function ClinicPricingSection({
  plans = DEFAULT_SITE_CONFIG.clinicPlans,
  whatsappDigits = DEFAULT_SITE_CONFIG.whatsappDigits,
}: {
  plans?: PricingCardConfig[];
  whatsappDigits?: string;
}) {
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
              href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(p.waText)}`}
              target="_blank"
              rel="noopener noreferrer"
              className={`mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-bold text-white transition ${
                p.featured
                  ? "bg-[#7C3AED] shadow-lg shadow-[#7C3AED]/30 hover:bg-[#6D28D9]"
                  : "bg-[#FF7A3D] hover:brightness-110"
              }`}
            >
              <MessageCircle className="h-4 w-4" />
              {p.cta || "Start 7-Day Free Trial"}
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}

export function AgencyPricingSection({
  packages = DEFAULT_SITE_CONFIG.agencyPackages,
  whatsappDigits = DEFAULT_SITE_CONFIG.whatsappDigits,
}: {
  packages?: PricingCardConfig[];
  whatsappDigits?: string;
}) {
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
              href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(p.waText)}`}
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
