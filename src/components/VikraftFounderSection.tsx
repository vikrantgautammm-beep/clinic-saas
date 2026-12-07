import React from "react";
import { Bot, Code2, Laptop, MessageCircle, Sparkles } from "lucide-react";

const HIGHLIGHTS = [
  {
    icon: Code2,
    title: "Custom SaaS & Websites",
    sub: "High-converting web apps & business portals",
  },
  {
    icon: Laptop,
    title: "Web + Windows (.exe)",
    sub: "Fast desktop & mobile live sync",
  },
  {
    icon: Bot,
    title: "24/7 WhatsApp AI",
    sub: "Hinglish booking & 15-min turn alerts",
  },
  {
    icon: MessageCircle,
    title: "Direct Founder Support",
    sub: "Straight WhatsApp access — zero ticket queues",
  },
];

export function VikraftFounderSection({
  whatsappDigits,
}: {
  whatsappDigits: string;
}) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-16">
      <div className="rounded-3xl sm:rounded-[32px] border border-[#2A2D3A] bg-[#171821] p-5 sm:p-10 lg:p-12">
        <div className="grid grid-cols-1 items-center gap-8 sm:gap-10 lg:grid-cols-12">
          {/* Left: Framed Studio Portrait */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-[280px] sm:max-w-[340px]">
              <div className="pointer-events-none absolute -inset-3 rounded-[36px] bg-gradient-to-tr from-[#7C3AED]/30 via-transparent to-[#FF7A3D]/25 blur-2xl" />
              <div className="relative overflow-hidden rounded-[28px] border border-[#2A2D3A] bg-[#0B0C12] p-2 shadow-2xl shadow-black/50">
                <div className="relative overflow-hidden rounded-[22px]">
                  <img
                    src="/founder-vikrant.jpg"
                    alt="Vikrant Gautam — Founder of VIKRAFT"
                    className="aspect-[4/4.4] w-full object-cover object-top"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0B0C12]/90 via-[#0B0C12]/35 to-transparent" />
                </div>

                {/* Clean Bottom Identity Strip */}
                <div className="mt-2 flex items-center justify-between rounded-2xl border border-[#2A2D3A] bg-[#171821] px-4 py-3">
                  <div>
                    <div className="text-sm font-extrabold text-white">
                      Vikrant Gautam
                    </div>
                    <div className="text-[11px] font-semibold text-[#FF7A3D]">
                      Founder &amp; Builder · VIKRAFT
                    </div>
                  </div>
                  <a
                    href={`https://wa.me/${whatsappDigits}?text=Hi%20Vikrant%2C%20I%20saw%20your%20profile%20on%20VIKRAFT%20and%20want%20to%20discuss%20a%20project`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#7C3AED] px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-[#6D28D9]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Chat
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Story + 4 Highlight Cards */}
          <div className="space-y-6 lg:col-span-7">
            <div className="space-y-2.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FF7A3D]">
                <Sparkles className="h-3.5 w-3.5" />
                Who Builds It
              </span>
              <h2 className="font-display text-3xl font-semibold leading-[1.12] tracking-tight text-white sm:text-4xl">
                Built by a Founder Who Obsesses Over{" "}
                <span className="text-[#7C3AED]">Speed &amp; Real Workflows.</span>
              </h2>
              <p className="text-sm leading-relaxed text-[#9CA3AF] sm:text-base">
                VIKRAFT is founded by <span className="font-bold text-white">Vikrant Gautam</span>.
                Every dashboard, 1-page A4 print layout, Windows desktop app, and Hinglish WhatsApp
                AI agent is engineered around how Indian clinics and businesses actually operate —
                zero bloat, fast onboarding, and direct founder support.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex items-start gap-3.5 rounded-2xl border border-[#2A2D3A] bg-[#0B0C12] p-4 transition hover:border-[#7C3AED]/60"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#7C3AED]/35 bg-[#7C3AED]/15 text-[#FF7A3D]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white">{item.title}</div>
                      <div className="mt-0.5 text-xs text-[#9CA3AF]">{item.sub}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
