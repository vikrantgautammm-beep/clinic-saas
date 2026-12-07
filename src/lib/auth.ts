import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const SESSION_COOKIE_NAME = "clinicflow_session";

function getSecret(): string {
  return (
    process.env.AUTH_SECRET ||
    "clinicflow-dev-secret-change-in-production-2026"
  );
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, originalHash] = stored.split(":");
  if (!salt || !originalHash) return false;
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return crypto.timingSafeEqual(
    Buffer.from(hash, "hex"),
    Buffer.from(originalHash, "hex")
  );
}

export interface SessionPayload {
  userId: string;
  role: string;
  clinicId: string | null;
  doctorId: string | null;
  exp: number;
}

export function signSessionToken(payload: SessionPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf-8").toString(
    "base64url"
  );
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  const [encoded, sig] = token.split(".");
  if (!encoded || !sig) return null;
  const expectedSig = crypto
    .createHmac("sha256", getSecret())
    .update(encoded)
    .digest("base64url");

  try {
    if (
      !crypto.timingSafeEqual(
        Buffer.from(sig, "utf-8"),
        Buffer.from(expectedSig, "utf-8")
      )
    ) {
      return null;
    }
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf-8")
    ) as SessionPayload;
    if (parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function getCurrentSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  const payload = verifySessionToken(token);
  if (!payload) return null;

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    include: {
      clinic: {
        select: { id: true, name: true, slug: true, practiceType: true, brandColor: true },
      },
      doctor: {
        select: { id: true, name: true, specialty: true },
      },
    },
  });
  if (!user) return null;
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    clinicId: user.clinicId,
    doctorId: user.doctorId,
    clinic: user.clinic,
    doctor: user.doctor,
  };
}

export async function requireAgencyAdmin() {
  const session = await getCurrentSession();
  if (!session) {
    return {
      session: null,
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }
  if (session.role !== "AGENCY_ADMIN") {
    return {
      session: null,
      error: NextResponse.json(
        { error: "Forbidden: Agency Admin access required" },
        { status: 403 }
      ),
    };
  }
  return { session, error: null };
}

export async function requireClinicAccess(
  clinicIdOrSlug: string,
  opts?: { allowRoles?: string[] }
) {
  const session = await getCurrentSession();
  if (!session) {
    return {
      session: null,
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  if (session.role !== "AGENCY_ADMIN") {
    const matchesId = session.clinicId === clinicIdOrSlug;
    const matchesSlug = session.clinic?.slug === clinicIdOrSlug;
    if (!matchesId && !matchesSlug) {
      return {
        session: null,
        error: NextResponse.json(
          { error: "Forbidden: Cross-clinic access denied" },
          { status: 403 }
        ),
      };
    }
  }

  if (opts?.allowRoles && !opts.allowRoles.includes(session.role)) {
    return {
      session: null,
      error: NextResponse.json(
        { error: "Forbidden: Insufficient role permissions" },
        { status: 403 }
      ),
    };
  }

  return { session, error: null };
}
