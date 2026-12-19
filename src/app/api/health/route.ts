import { NextResponse } from "next/server";
import { prisma, getCloudflareD1Binding } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const isD1 = Boolean(getCloudflareD1Binding());
  try {
    const productCount = await prisma.product.count({
      where: { deletedAt: null },
    });
    return NextResponse.json({
      ok: true,
      database: isD1 ? "cloudflare-d1" : "sqlite-local",
      productCount,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Erro desconhecido de base de dados";
    return NextResponse.json(
      {
        ok: false,
        database: isD1 ? "cloudflare-d1" : "sqlite-local",
        error: message,
      },
      { status: 500 }
    );
  }
}
