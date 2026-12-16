import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const validateSchema = z.object({
  code: z.string().min(2),
  subtotal: z.coerce.number().int().min(0),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = validateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Informe um código de cupom válido." },
        { status: 400 }
      );
    }

    const code = parsed.data.code.trim().toUpperCase();
    const subtotal = parsed.data.subtotal;

    const coupon = await prisma.coupon.findUnique({ where: { code } });
    if (!coupon || !coupon.isActive) {
      return NextResponse.json(
        { error: "Cupom inválido ou inativo." },
        { status: 404 }
      );
    }

    if (coupon.expiresAt && coupon.expiresAt < new Date()) {
      return NextResponse.json(
        { error: "Este cupom já expirou." },
        { status: 400 }
      );
    }

    if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
      return NextResponse.json(
        { error: "Este cupom atingiu o limite máximo de utilizações." },
        { status: 400 }
      );
    }

    if (coupon.minOrderAmount && subtotal < coupon.minOrderAmount) {
      return NextResponse.json(
        {
          error: `Compra mínima de ${coupon.minOrderAmount.toLocaleString("pt-AO")} Kz para usar este cupom.`,
        },
        { status: 400 }
      );
    }

    const rawDiscount =
      coupon.discountType === "PERCENT"
        ? Math.round((subtotal * coupon.discountValue) / 100)
        : coupon.discountValue;

    const discountAmount = Math.min(subtotal, Math.max(0, rawDiscount));

    return NextResponse.json({
      coupon: {
        code: coupon.code,
        description: coupon.description,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
      },
      discountAmount,
      finalTotal: Math.max(0, subtotal - discountAmount),
    });
  } catch {
    return NextResponse.json(
      { error: "Erro ao validar cupom." },
      { status: 500 }
    );
  }
}
