import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";

export async function GET() {
  const { error } = await requireAdminApi();
  if (error) return error;

  const [products, sales, recentSales, recentLeads, recentAudit] =
    await Promise.all([
      prisma.product.findMany({
        where: { deletedAt: null },
        select: {
          id: true,
          name: true,
          sku: true,
          stock: true,
          minStock: true,
          isActive: true,
          price: true,
          promoPrice: true,
          brand: { select: { name: true } },
        },
      }),
      prisma.sale.findMany({
        where: { status: { not: "CANCELLED" } },
        select: { id: true, total: true, status: true, createdAt: true },
      }),
      prisma.sale.findMany({
        orderBy: { createdAt: "desc" },
        take: 6,
        include: { items: true },
      }),
      prisma.whatsAppLead.findMany({
        orderBy: { createdAt: "desc" },
        take: 6,
      }),
      prisma.auditLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 8,
      }),
    ]);

  const totalProducts = products.length;
  const activeProducts = products.filter((p) => p.isActive).length;
  const lowStockProducts = products.filter(
    (p) => p.stock > 0 && p.stock <= p.minStock
  );
  const outOfStockProducts = products.filter((p) => p.stock === 0);
  const totalSales = sales.length;
  const totalRevenue = sales.reduce((sum, s) => sum + s.total, 0);
  const pendingSales = sales.filter((s) => s.status === "PENDING").length;

  return NextResponse.json({
    kpis: {
      totalProducts,
      activeProducts,
      totalSales,
      pendingSales,
      lowStockCount: lowStockProducts.length + outOfStockProducts.length,
      outOfStockCount: outOfStockProducts.length,
      totalRevenue,
    },
    lowStockProducts: [...outOfStockProducts, ...lowStockProducts].slice(0, 8),
    recentSales,
    recentLeads,
    recentAudit,
  });
}
