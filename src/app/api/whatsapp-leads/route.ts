import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";

const leadSchema = z.object({
  productId: z.string().optional().nullable(),
  productName: z.string().min(1),
  quantity: z.number().int().min(1).max(99).default(1),
  unitPrice: z.number().int().min(0),
  totalPrice: z.number().int().min(0).optional(),
  message: z.string().min(1).max(4000),
  itemsJson: z.string().optional().nullable(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = leadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
    }

    const { productId, productName, quantity, unitPrice, totalPrice, message, itemsJson } =
      parsed.data;

    const lead = await prisma.whatsAppLead.create({
      data: {
        productId: productId || null,
        productName,
        quantity,
        unitPrice,
        totalPrice: totalPrice ?? unitPrice * quantity,
        message,
        itemsJson: itemsJson || null,
      },
    });

    return NextResponse.json({ id: lead.id }, { status: 201 });
  } catch (err) {
    console.error("Erro ao registar interesse WhatsApp:", err);
    return NextResponse.json({ error: "Erro interno." }, { status: 500 });
  }
}

export async function GET() {
  const { error } = await requireAdminApi();
  if (error) return error;

  const leads = await prisma.whatsAppLead.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    include: {
      product: { select: { id: true, name: true, sku: true, volume: true } },
    },
  });

  return NextResponse.json({ leads });
}
