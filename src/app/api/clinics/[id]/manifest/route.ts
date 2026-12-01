import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const clinic = await prisma.clinic.findFirst({
    where: { OR: [{ id }, { slug: id }] },
    select: { name: true, slug: true, tagline: true },
  });

  if (!clinic) {
    return NextResponse.json({ error: "Clinic not found" }, { status: 404 });
  }

  const manifest = {
    name: clinic.name,
    short_name: clinic.name.slice(0, 18),
    description: clinic.tagline || `${clinic.name} Practice Portal`,
    start_url: `/c/${clinic.slug}`,
    scope: `/c/${clinic.slug}`,
    display: "standalone",
    background_color: "#050811",
    theme_color: "#050811",
  };

  return NextResponse.json(manifest, {
    headers: {
      "Content-Type": "application/manifest+json",
    },
  });
}
