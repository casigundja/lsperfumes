import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const hasDatabaseUrl = Boolean(process.env.DATABASE_URL);
  if (!hasDatabaseUrl) {
    return NextResponse.json(
      {
        ok: false,
        error: "DATABASE_URL não configurada nas variáveis de ambiente.",
      },
      { status: 500 }
    );
  }

  try {
    const productCount = await prisma.product.count({
      where: { deletedAt: null },
    });
    return NextResponse.json({
      ok: true,
      database: "connected",
      productCount,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Erro desconhecido de base de dados";
    return NextResponse.json(
      {
        ok: false,
        database: "error",
        error: message,
      },
      { status: 500 }
    );
  }
}
