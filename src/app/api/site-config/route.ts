import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";
import {
  DEFAULT_SITE_CONFIG,
  getSiteConfig,
  mergeSiteConfig,
  type VikraftSiteConfig,
} from "@/lib/site-config";

export const dynamic = "force-dynamic";

export async function GET() {
  const config = await getSiteConfig();
  return NextResponse.json({ config });
}

export async function PATCH(request: Request) {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "AGENCY_ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = (await request.json()) as Partial<VikraftSiteConfig> & { reset?: boolean };
    const nextConfig = body.reset
      ? DEFAULT_SITE_CONFIG
      : mergeSiteConfig({ ...(await getSiteConfig()), ...body });

    await prisma.siteConfig.upsert({
      where: { id: "default" },
      update: { configJson: JSON.stringify(nextConfig) },
      create: { id: "default", configJson: JSON.stringify(nextConfig) },
    });

    return NextResponse.json({ config: nextConfig });
  } catch (error) {
    console.error("PATCH /api/site-config error:", error);
    return NextResponse.json(
      { error: "Failed to save site configuration" },
      { status: 500 }
    );
  }
}
