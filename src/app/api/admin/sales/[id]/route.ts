import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";

const updateSaleSchema = z.object({
  status: z
    .enum([
      "PENDING",
      "CONFIRMED",
      "PREPARING",
      "SHIPPED",
      "DELIVERED",
      "CANCELLED",
    ])
    .optional(),
  paymentMethod: z
    .enum(["TRANSFERENCIA", "MULTICAIXA_EXPRESS", "PAGAMENTO_ENTREGA", "OUTRO"])
    .optional(),
  notes: z.string().optional().nullable(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { session, error } = await requireAdminApi();
  if (error) return error;

  const { id } = await context.params;
  const body = await req.json();
  const parsed = updateSaleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }

  try {
    const updated = await prisma.$transaction(async (tx) => {
      const existing = await tx.sale.findUnique({
        where: { id },
        include: { items: true },
      });
      if (!existing) throw new Error("NOT_FOUND");

      const nextStatus = parsed.data.status ?? existing.status;

      // Impede reabrir venda já cancelada para evitar corrupção de inventário
      if (existing.status === "CANCELLED" && nextStatus !== "CANCELLED") {
        throw new Error("CANNOT_REOPEN_CANCELLED");
      }

      // Se a venda passar a CANCELLED (e antes não era), estornar o estoque e cupom automaticamente
      if (existing.status !== "CANCELLED" && nextStatus === "CANCELLED") {
        for (const item of existing.items) {
          const prod = await tx.product.findUnique({
            where: { id: item.productId },
          });
          if (prod) {
            const newStock = prod.stock + item.quantity;
            await tx.product.update({
              where: { id: prod.id },
              data: { stock: newStock },
            });
            await tx.stockMovement.create({
              data: {
                productId: prod.id,
                type: "CANCEL_RETURN",
                quantity: item.quantity,
                previousStock: prod.stock,
                newStock,
                reason: `Estorno por cancelamento da venda ${existing.code}`,
                referenceId: existing.id,
                adminUserId: session.id,
              },
            });
          }
        }

        if (existing.couponCode) {
          await tx.coupon.updateMany({
            where: { code: existing.couponCode, usedCount: { gt: 0 } },
            data: { usedCount: { decrement: 1 } },
          });
        }
      }

      return tx.sale.update({
        where: { id },
        data: {
          status: nextStatus,
          ...(parsed.data.paymentMethod !== undefined
            ? { paymentMethod: parsed.data.paymentMethod }
            : {}),
          ...(parsed.data.notes !== undefined ? { notes: parsed.data.notes } : {}),
        },
        include: { items: true },
      });
    });

    await recordAuditLog({
      admin: session,
      action: "SALE_UPDATE",
      entity: "Sale",
      entityId: updated.id,
      details: `Venda ${updated.code} atualizada para estado ${updated.status}`,
    });

    return NextResponse.json({ sale: updated });
  } catch (err: unknown) {
    if ((err as Error)?.message === "NOT_FOUND") {
      return NextResponse.json({ error: "Venda não encontrada." }, { status: 404 });
    }
    if ((err as Error)?.message === "CANNOT_REOPEN_CANCELLED") {
      return NextResponse.json(
        {
          error:
            "Vendas canceladas não podem ser reabertas (o estoque já foi estornado). Registe uma nova venda.",
        },
        { status: 400 }
      );
    }
    return NextResponse.json({ error: "Erro ao atualizar venda." }, { status: 500 });
  }
}
