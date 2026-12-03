export interface ClinicMeta {
  monSat?: string;
  sunday?: string;
  renewalDate?: string; // YYYY-MM-DD
  trialEndsAt?: string; // YYYY-MM-DD
  adminNotice?: string;
  whatsappMaintenance?: boolean;
}

export function parseClinicMeta(workingHoursJson?: string | null): ClinicMeta {
  if (!workingHoursJson) return {};
  try {
    const parsed = JSON.parse(workingHoursJson);
    return typeof parsed === "object" && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

export function mergeClinicMeta(
  workingHoursJson: string | null | undefined,
  updates: Partial<
    Pick<
      ClinicMeta,
      "renewalDate" | "trialEndsAt" | "adminNotice" | "whatsappMaintenance"
    >
  >
): string {
  const current = parseClinicMeta(workingHoursJson);
  const next: ClinicMeta = { ...current };
  if (updates.renewalDate !== undefined) {
    next.renewalDate = updates.renewalDate.trim();
  }
  if (updates.trialEndsAt !== undefined) {
    next.trialEndsAt = updates.trialEndsAt.trim();
  }
  if (updates.adminNotice !== undefined) {
    next.adminNotice = updates.adminNotice.trim();
  }
  if (updates.whatsappMaintenance !== undefined) {
    next.whatsappMaintenance = Boolean(updates.whatsappMaintenance);
  }
  return JSON.stringify(next);
}

export function addDaysIsoDate(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function getRenewalDaysRemaining(renewalDate?: string): number | null {
  if (!renewalDate) return null;
  const [y, m, d] = renewalDate.split("-").map(Number);
  if (!y || !m || !d) return null;
  const now = new Date();
  const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const dueUtc = Date.UTC(y, m - 1, d);
  return Math.round((dueUtc - todayUtc) / (1000 * 60 * 60 * 24));
}
