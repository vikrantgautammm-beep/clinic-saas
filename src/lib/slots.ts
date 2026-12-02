import { prisma } from "@/lib/prisma";

export interface TimeSlotInfo {
  iso: string;
  label: string;
  available: boolean;
  reason?: "BOOKED" | "PAST";
}

export async function getAvailableSlotsForDate(params: {
  clinicId: string;
  dateStr: string; // YYYY-MM-DD
  doctorId?: string | null;
  durationMin?: number;
}): Promise<TimeSlotInfo[]> {
  const [year, month, day] = params.dateStr.split("-").map(Number);
  if (!year || !month || !day) return [];

  const dayStart = new Date(year, month - 1, day, 0, 0, 0, 0);
  const dayEnd = new Date(year, month - 1, day, 23, 59, 59, 999);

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

  // Clinic hours 09:30 to 20:00 in 30-min steps
  for (let mins = 9 * 60 + 30; mins <= 19 * 60 + 30; mins += 30) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    const slotDate = new Date(year, month - 1, day, h, m, 0, 0);
    const slotStart = slotDate.getTime();
    const slotEnd = slotStart + duration * 60 * 1000;

    const label = slotDate.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

    if (slotStart < now - 5 * 60 * 1000) {
      slots.push({
        iso: slotDate.toISOString(),
        label,
        available: false,
        reason: "PAST",
      });
      continue;
    }

    const overlaps = existing.some((appt) => {
      const aStart = new Date(appt.scheduledAt).getTime();
      const aEnd = aStart + (appt.durationMin || 20) * 60 * 1000;
      return slotStart < aEnd && slotEnd > aStart;
    });

    slots.push({
      iso: slotDate.toISOString(),
      label,
      available: !overlaps,
      reason: overlaps ? "BOOKED" : undefined,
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
