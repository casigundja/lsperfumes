import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";

const createSaleSchema = z.object({
  customerName: z.string().min(2, "Nome do cliente obrigatório"),
  customerPhone: z.string().min(6, "Contacto do cliente obrigatório"),
  customerLocation: z.string().optional().nullable(),
  deliveryZone: z.string().optional().nullable(),
  deliveryFee: z.coerce.number().int().min(0).default(0),
  couponCode: z.string().optional().nullable(),
  leadId: z.string().optional().nullable(),
  paymentMethod: z
    .enum(["TRANSFERENCIA", "MULTICAIXA_EXPRESS", "PAGAMENTO_ENTREGA", "OUTRO"])
    .default("MULTICAIXA_EXPRESS"),
  status: z
    .enum(["PENDING", "CONFIRMED", "PREPARING", "SHIPPED", "DELIVERED"])
    .default("CONFIRMED"),
  notes: z.string().optional().nullable(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.coerce.number().int().min(1),
      })
    )
    .min(1, "Adicione pelo menos um perfume à venda"),
});

export async function GET() {
  const { error } = await requireAdminApi();
  if (error) return error;

  const sales = await prisma.sale.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      items: true,
      adminUser: { select: { name: true } },
    },
  });

  return NextResponse.json({ sales });
}

export async function POST(req: Request) {
  const { session, error } = await requireAdminApi();
  if (error) return error;

  const body = await req.json();
  const parsed = createSaleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Dados inválidos." },
      { status: 400 }
    );
  }

  const data = parsed.data;

  try {
    const sale = await prisma.$transaction(async (tx) => {
      const productIds = data.items.map((i) => i.productId);
      const products = await tx.product.findMany({
        where: { id: { in: productIds }, deletedAt: null },
        include: { brand: true },
      });

      const productMap = new Map(products.map((p) => [p.id, p]));
      let subtotal = 0;

      const preparedItems: Array<{
        productId: string;
        productName: string;
        productSku: string;
        productVolume: string;
        unitPrice: number;
        quantity: number;
        lineTotal: number;
        previousStock: number;
      }> = [];

      for (const item of data.items) {
        const prod = productMap.get(item.productId);
        if (!prod) {
          throw new Error(`Produto não encontrado (${item.productId}).`);
        }
        if (prod.stock < item.quantity) {
          throw new Error(
            `Estoque insuficiente para ${prod.name} (disponível: ${prod.stock}).`
          );
        }
        const unitPrice = prod.promoPrice ?? prod.price;
        const lineTotal = unitPrice * item.quantity;
        subtotal += lineTotal;
        preparedItems.push({
          productId: prod.id,
          productName: `${prod.brand.name} ${prod.name}`,
          productSku: prod.sku,
          productVolume: prod.volume,
          unitPrice,
          quantity: item.quantity,
          lineTotal,
          previousStock: prod.stock,
        });
      }

      let discountAmount = 0;
      let appliedCouponCode: string | null = null;
      if (data.couponCode && data.couponCode.trim()) {
        const code = data.couponCode.trim().toUpperCase();
        const coupon = await tx.coupon.findUnique({ where: { code } });
        if (!coupon || !coupon.isActive) {
          throw new Error(`Cupom "${code}" inválido ou inativo.`);
        }
        if (coupon.expiresAt && coupon.expiresAt < new Date()) {
          throw new Error(`Cupom "${code}" expirado.`);
        }
        if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
          throw new Error(`Cupom "${code}" atingiu o limite de utilizações.`);
        }
        if (coupon.minOrderAmount && subtotal < coupon.minOrderAmount) {
          throw new Error(
            `Cupom "${code}" exige pedido mínimo de ${coupon.minOrderAmount} Kz.`
          );
        }
        const raw =
          coupon.discountType === "PERCENT"
            ? Math.round((subtotal * coupon.discountValue) / 100)
            : coupon.discountValue;
        discountAmount = Math.min(subtotal, Math.max(0, raw));
        appliedCouponCode = coupon.code;

        await tx.coupon.update({
          where: { id: coupon.id },
          data: { usedCount: { increment: 1 } },
        });
      }

      const count = await tx.sale.count();
      const year = new Date().getFullYear();
      const code = `LS-${year}-${String(count + 1).padStart(4, "0")}`;
      const total = Math.max(0, subtotal - discountAmount + data.deliveryFee);

      const createdSale = await tx.sale.create({
        data: {
          code,
          customerName: data.customerName.trim(),
          customerPhone: data.customerPhone.trim(),
          customerLocation: data.customerLocation?.trim() || null,
          deliveryZone: data.deliveryZone?.trim() || null,
          deliveryFee: data.deliveryFee,
          couponCode: appliedCouponCode,
          discountAmount,
          paymentMethod: data.paymentMethod,
          status: data.status,
          subtotal,
          total,
          notes: data.notes?.trim() || null,
          source: "WHATSAPP",
          adminUserId: session.id,
          items: {
            create: preparedItems.map((i) => ({
              productId: i.productId,
              productName: i.productName,
              productSku: i.productSku,
              productVolume: i.productVolume,
              unitPrice: i.unitPrice,
              quantity: i.quantity,
              lineTotal: i.lineTotal,
            })),
          },
        },
        include: { items: true },
      });

      if (data.leadId) {
        await tx.whatsAppLead
          .update({
            where: { id: data.leadId },
            data: { convertedSaleId: createdSale.id },
          })
          .catch(() => {});
      }

      // Atualização automática de estoque + histórico de movimentação
      for (const item of preparedItems) {
        const newStock = item.previousStock - item.quantity;
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: newStock },
        });
        await tx.stockMovement.create({
          data: {
            productId: item.productId,
            type: "SALE",
            quantity: -item.quantity,
            previousStock: item.previousStock,
            newStock,
            reason: `Venda ${createdSale.code} (${createdSale.customerName})`,
            referenceId: createdSale.id,
            adminUserId: session.id,
          },
        });
      }

      return createdSale;
    });

    await recordAuditLog({
      admin: session,
      action: "SALE_CREATE",
      entity: "Sale",
      entityId: sale.id,
      details: `Venda ${sale.code} registada para ${sale.customerName} — Total: ${sale.total} Kz`,
    });

    return NextResponse.json({ sale }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Erro ao registar venda.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
