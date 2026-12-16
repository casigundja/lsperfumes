import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminRole } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";

const couponSchema = z.object({
  code: z.string().min(3, "Código deve ter pelo menos 3 caracteres"),
  description: z.string().optional().nullable(),
  discountType: z.enum(["PERCENT", "FIXED"]).default("PERCENT"),
  discountValue: z.coerce.number().int().min(1, "Valor do desconto obrigatório"),
  minOrderAmount: z.coerce.number().int().min(0).optional().nullable(),
  maxUses: z.coerce.number().int().min(1).optional().nullable(),
  expiresAt: z.string().optional().nullable(),
  isActive: z.boolean().default(true),
});

export async function GET() {
  const { error } = await requireAdminRole(["ADMIN", "MANAGER"]);
  if (error) return error;

  const coupons = await prisma.coupon.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ coupons });
}

export async function POST(req: Request) {
  const { session, error } = await requireAdminRole(["ADMIN", "MANAGER"]);
  if (error) return error;

  const body = await req.json();
  const parsed = couponSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Dados inválidos." },
      { status: 400 }
    );
  }

  const data = parsed.data;
  if (data.discountType === "PERCENT" && data.discountValue > 90) {
    return NextResponse.json(
      { error: "O desconto percentual não pode ultrapassar 90%." },
      { status: 400 }
    );
  }

  try {
    const coupon = await prisma.coupon.create({
      data: {
        code: data.code.trim().toUpperCase().replace(/\s+/g, ""),
        description: data.description?.trim() || null,
        discountType: data.discountType,
        discountValue: data.discountValue,
        minOrderAmount: data.minOrderAmount || null,
        maxUses: data.maxUses || null,
        expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
        isActive: data.isActive,
      },
    });

    await recordAuditLog({
      admin: session,
      action: "COUPON_CREATE",
      entity: "Coupon",
      entityId: coupon.id,
      details: `Cupom criado: ${coupon.code}`,
    });

    return NextResponse.json({ coupon }, { status: 201 });
  } catch (err: unknown) {
    if ((err as { code?: string })?.code === "P2002") {
      return NextResponse.json(
        { error: "Já existe um cupom com este código." },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Erro ao criar cupom." },
      { status: 500 }
    );
  }
}
