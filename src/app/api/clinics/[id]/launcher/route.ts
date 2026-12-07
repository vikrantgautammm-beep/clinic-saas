import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireClinicAccess } from "@/lib/auth";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const auth = await requireClinicAccess(id);
  if (auth.error) return auth.error;
  const clinic = await prisma.clinic.findFirst({
    where: { OR: [{ id }, { slug: id }] },
    select: { name: true, slug: true },
  });

  if (!clinic) {
    return NextResponse.json({ error: "Clinic not found" }, { status: 404 });
  }

  const url = new URL(request.url);
  const origin = `${url.protocol}//${url.host}`;
  const portalUrl = `${origin}/c/${clinic.slug}`;
  const safeFileSlug = clinic.slug.replace(/[^a-z0-9-]/gi, "-");

  const batContent = `@echo off
title ${clinic.name} — Desktop Software
echo Launching ${clinic.name} Portal...

if exist "%ProgramFiles(x86)%\\Microsoft\\Edge\\Application\\msedge.exe" (
  start "" "%ProgramFiles(x86)%\\Microsoft\\Edge\\Application\\msedge.exe" --app="${portalUrl}" --window-size=1380,880
  exit /b
)

if exist "%ProgramFiles%\\Microsoft\\Edge\\Application\\msedge.exe" (
  start "" "%ProgramFiles%\\Microsoft\\Edge\\Application\\msedge.exe" --app="${portalUrl}" --window-size=1380,880
  exit /b
)

if exist "%ProgramFiles%\\Google\\Chrome\\Application\\chrome.exe" (
  start "" "%ProgramFiles%\\Google\\Chrome\\Application\\chrome.exe" --app="${portalUrl}" --window-size=1380,880
  exit /b
)

start "" "${portalUrl}"
`;

  return new NextResponse(batContent, {
    status: 200,
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Disposition": `attachment; filename="${safeFileSlug}-Desktop-App.bat"`,
    },
  });
}
