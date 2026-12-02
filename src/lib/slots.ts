import { prisma } from "@/lib/prisma";

export interface TimeSlotInfo {
  iso: string;
  label: string;
  available: boolean;
  bookedCount: number;
  reason?: "BOOKED" | "PAST";
}

function formatSlotLabel(hour24: number, minute: number): string {
  const period = hour24 >= 12 ? "pm" : "am";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${String(hour12).padStart(2, "0")}:${String(minute).padStart(2, "0")} ${period}`;
}

export async function getAvailableSlotsForDate(params: {
  clinicId: string;
  dateStr: string; // YYYY-MM-DD
  doctorId?: string | null;
  durationMin?: number;
  tzOffsetMin?: number; // JS getTimezoneOffset(), e.g. -330 for IST (+05:30)
}): Promise<TimeSlotInfo[]> {
  const [year, month, day] = params.dateStr.split("-").map(Number);
  if (!year || !month || !day) return [];

  // Default to IST (-330) so Vercel UTC servers match Indian clinic hours
  const offsetMin =
    typeof params.tzOffsetMin === "number" && Number.isFinite(params.tzOffsetMin)
      ? params.tzOffsetMin
      : -330;

  const dayStart = new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0) + offsetMin * 60 * 1000);
  const dayEnd = new Date(Date.UTC(year, month - 1, day, 23, 59, 59, 999) + offsetMin * 60 * 1000);

  const existing = await prisma.appointment.findMany({
    where: {
      clinicId: params.clinicId,
      status: { notIn: ["CANCELLED", "NO_SHOW"] },
      ...(params.doctorId ? { doctorId: params.doctorId } : {}),
      scheduledAt: { gte: dayStart, lte: dayEnd },
    },
    select: { scheduledAt: true, durationMin: true },
  });

  const duration = params.durationMin ?? 30;
  const slots: TimeSlotInfo[] = [];
  const now = Date.now();

  // Clinic hours 09:30 to 20:00 in 30-min steps in clinic's local timezone
  for (let mins = 9 * 60 + 30; mins <= 19 * 60 + 30; mins += 30) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    const slotStart = Date.UTC(year, month - 1, day, h, m, 0, 0) + offsetMin * 60 * 1000;
    const slotEnd = slotStart + duration * 60 * 1000;
    const slotDate = new Date(slotStart);
    const label = formatSlotLabel(h, m);

    const bookedCount = existing.filter((appt) => {
      const aStart = new Date(appt.scheduledAt).getTime();
      const aEnd = aStart + (appt.durationMin || 20) * 60 * 1000;
      return slotStart < aEnd && slotEnd > aStart;
    }).length;

    if (slotStart < now - 5 * 60 * 1000) {
      slots.push({
        iso: slotDate.toISOString(),
        label,
        available: false,
        bookedCount,
        reason: "PAST",
      });
      continue;
    }

    slots.push({
      iso: slotDate.toISOString(),
      label,
      available: bookedCount === 0,
      bookedCount,
      reason: bookedCount > 0 ? "BOOKED" : undefined,
    });
  }

  return slots;
}

export async function isSlotAvailable(params: {
  clinicId: string;
  doctorId?: string | null;
  scheduledAt: Date;
  durationMin?: number;
  excludeAppointmentId?: string;
}): Promise<boolean> {
  const duration = params.durationMin ?? 20;
  const start = params.scheduledAt.getTime();
  const end = start + duration * 60 * 1000;

  const windowStart = new Date(start - 2 * 60 * 60 * 1000);
  const windowEnd = new Date(end + 2 * 60 * 60 * 1000);

  const candidates = await prisma.appointment.findMany({
    where: {
      clinicId: params.clinicId,
      status: { notIn: ["CANCELLED", "NO_SHOW"] },
      ...(params.doctorId ? { doctorId: params.doctorId } : {}),
      ...(params.excludeAppointmentId ? { id: { not: params.excludeAppointmentId } } : {}),
      scheduledAt: { gte: windowStart, lte: windowEnd },
    },
    select: { scheduledAt: true, durationMin: true },
  });

  return !candidates.some((appt) => {
    const aStart = new Date(appt.scheduledAt).getTime();
    const aEnd = aStart + (appt.durationMin || 20) * 60 * 1000;
    return start < aEnd && end > aStart;
  });
}

export async function findNearestAvailableSlot(params: {
  clinicId: string;
  doctorId?: string | null;
  desiredDate: Date;
  durationMin?: number;
}): Promise<{ slot: Date; wasShifted: boolean }> {
  const ok = await isSlotAvailable({
    clinicId: params.clinicId,
    doctorId: params.doctorId,
    scheduledAt: params.desiredDate,
    durationMin: params.durationMin,
  });
  if (ok) {
    return { slot: params.desiredDate, wasShifted: false };
  }

  // Search next 8 30-minute increments
  for (let step = 1; step <= 8; step++) {
    const next = new Date(params.desiredDate.getTime() + step * 30 * 60 * 1000);
    if (next.getHours() >= 20) break;
    const free = await isSlotAvailable({
      clinicId: params.clinicId,
      doctorId: params.doctorId,
      scheduledAt: next,
      durationMin: params.durationMin,
    });
    if (free) {
      return { slot: next, wasShifted: true };
    }
  }

  return { slot: params.desiredDate, wasShifted: false };
}
