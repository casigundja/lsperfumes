import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";

const stockActionSchema = z.object({
  productId: z.string().min(1),
  type: z.enum(["IN", "OUT", "ADJUSTMENT"]),
  quantity: z.coerce.number().int().min(0),
  reason: z.string().min(2, "Indique o motivo da movimentação"),
});

export async function GET() {
  const { error } = await requireAdminApi();
  if (error) return error;

  const [products, movements] = await Promise.all([
    prisma.product.findMany({
      where: { deletedAt: null },
      select: {
        id: true,
        name: true,
        sku: true,
        volume: true,
        stock: true,
        minStock: true,
        isActive: true,
        brand: { select: { name: true } },
      },
      orderBy: [{ stock: "asc" }, { name: "asc" }],
    }),
    prisma.stockMovement.findMany({
      orderBy: { createdAt: "desc" },
      take: 60,
      include: {
        product: { select: { name: true, sku: true, volume: true } },
        adminUser: { select: { name: true } },
      },
    }),
  ]);

  return NextResponse.json({ products, movements });
}

export async function POST(req: Request) {
  const { session, error } = await requireAdminApi();
  if (error) return error;

  const body = await req.json();
  const parsed = stockActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Dados inválidos." },
      { status: 400 }
    );
  }

  const { productId, type, quantity, reason } = parsed.data;

  try {
    const result = await prisma.$transaction(async (tx) => {
      const product = await tx.product.findFirst({
        where: { id: productId, deletedAt: null },
      });
      if (!product) {
        throw new Error("NOT_FOUND");
      }

      const previousStock = product.stock;
      let newStock = previousStock;
      let delta = 0;

      if (type === "IN") {
        if (quantity <= 0) throw new Error("QTY_POSITIVE");
        newStock = previousStock + quantity;
        delta = quantity;
      } else if (type === "OUT") {
        if (quantity <= 0) throw new Error("QTY_POSITIVE");
        if (quantity > previousStock) throw new Error("INSUFFICIENT_STOCK");
        newStock = previousStock - quantity;
        delta = -quantity;
      } else {
        // ADJUSTMENT sets exact target stock
        newStock = quantity;
        delta = newStock - previousStock;
      }

      const updated = await tx.product.update({
        where: { id: productId },
        data: { stock: newStock },
      });

      const movement = await tx.stockMovement.create({
        data: {
          productId,
          type,
          quantity: delta,
          previousStock,
          newStock,
          reason: reason.trim(),
          adminUserId: session.id,
        },
        include: {
          product: { select: { name: true, sku: true } },
        },
      });

      return { updated, movement };
    });

    await recordAuditLog({
      admin: session,
      action: `STOCK_${type}`,
      entity: "StockMovement",
      entityId: result.movement.id,
      details: `${result.movement.product.name}: ${result.movement.previousStock} -> ${result.movement.newStock} (${reason})`,
    });

    return NextResponse.json(result, { status: 201 });
  } catch (err: unknown) {
    const msg = (err as Error)?.message;
    if (msg === "NOT_FOUND") {
      return NextResponse.json({ error: "Produto não encontrado." }, { status: 404 });
    }
    if (msg === "QTY_POSITIVE") {
      return NextResponse.json({ error: "A quantidade deve ser maior que zero." }, { status: 400 });
    }
    if (msg === "INSUFFICIENT_STOCK") {
      return NextResponse.json({ error: "Estoque insuficiente para esta saída." }, { status: 400 });
    }
    console.error("Erro na movimentação de estoque:", err);
    return NextResponse.json({ error: "Erro ao atualizar estoque." }, { status: 500 });
  }
}
