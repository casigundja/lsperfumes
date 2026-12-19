import React from "react";
import Link from "next/link";
import {
  Package,
  ShoppingBag,
  AlertTriangle,
  Banknote,
  MessageCircle,
  History,
  ArrowUpRight,
  Plus,
  ExternalLink,
  CheckCircle2,
  TrendingUp,
  Award,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import {
  formatDateAO,
  formatKz,
  formatShortKz,
  parseImages,
  SALE_STATUS_LABELS,
} from "@/lib/format";

export const dynamic = "force-dynamic";

const STATUS_BADGE_STYLES: Record<string, string> = {
  PENDING: "text-amber-700",
  CONFIRMED: "text-blue-700",
  PREPARING: "text-indigo-700",
  SHIPPED: "text-purple-700",
  DELIVERED: "text-emerald-700",
  CANCELLED: "text-rose-600",
};

export default async function AdminDashboardPage() {
  const [products, sales, recentSales, recentLeads, recentAudit, saleItems] =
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
          images: true,
          brand: { select: { name: true } },
        },
      }),
      prisma.sale.findMany({
        where: { status: { not: "CANCELLED" } },
        select: { id: true, total: true, status: true, createdAt: true },
      }),
      prisma.sale.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
        include: { items: true },
      }),
      prisma.whatsAppLead.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
      prisma.auditLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 6,
      }),
      prisma.saleItem.findMany({
        where: { sale: { status: { not: "CANCELLED" } } },
        select: {
          productId: true,
          productName: true,
          productVolume: true,
          quantity: true,
          lineTotal: true,
        },
      }),
    ]);

  const totalProducts = products.length;
  const activeProducts = products.filter((p) => p.isActive).length;
  const outOfStock = products.filter((p) => p.stock === 0);
  const lowOnly = products.filter((p) => p.stock > 0 && p.stock <= p.minStock);
  const healthyStock = products.filter((p) => p.stock > p.minStock);
  const lowStock = [...outOfStock, ...lowOnly];

  const totalSales = sales.length;
  const totalRevenue = sales.reduce((sum, s) => sum + s.total, 0);
  const avgTicket = totalSales > 0 ? Math.round(totalRevenue / totalSales) : 0;

  const healthyPct = totalProducts
    ? Math.round((healthyStock.length / totalProducts) * 100)
    : 0;
  const lowPct = totalProducts
    ? Math.round((lowOnly.length / totalProducts) * 100)
    : 0;
  const outPct = totalProducts
    ? Math.max(0, 100 - healthyPct - lowPct)
    : 0;

  // Build last 7 days revenue series
  const days: Array<{ key: string; label: string; total: number }> = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = new Intl.DateTimeFormat("pt-AO", {
      day: "2-digit",
      month: "2-digit",
    }).format(d);
    days.push({ key, label, total: 0 });
  }
  const dayMap = new Map(days.map((d) => [d.key, d]));
  for (const s of sales) {
    const key = new Date(s.createdAt).toISOString().slice(0, 10);
    const bucket = dayMap.get(key);
    if (bucket) bucket.total += s.total;
  }
  const maxDayRevenue = Math.max(1, ...days.map((d) => d.total));

  // Top 5 Bestselling Perfumes
  const topMap = new Map<
    string,
    { name: string; volume: string; units: number; revenue: number }
  >();
  for (const item of saleItems) {
    const existing = topMap.get(item.productId);
    if (existing) {
      existing.units += item.quantity;
      existing.revenue += item.lineTotal;
    } else {
      topMap.set(item.productId, {
        name: item.productName,
        volume: item.productVolume,
        units: item.quantity,
        revenue: item.lineTotal,
      });
    }
  }
  const topSellers = Array.from(topMap.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0B0B0B]">
            Bom dia, Equipa LS Perfumes
          </h1>
          <p className="text-sm text-[#6B5F4F] mt-0.5">
            Acompanhe o desempenho comercial, alertas de inventário e interesses do WhatsApp em tempo real.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/vendas"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-white border border-black/10 text-[#0B0B0B] text-xs font-semibold hover:border-[#D4AF37] hover:bg-[#FAF8F5] transition-colors shadow-2xs"
          >
            <Plus className="w-3.5 h-3.5 text-[#856817]" />
            Registar Venda
          </Link>
          <Link
            href="/admin/produtos"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#0B0B0B] text-[#D4AF37] text-xs font-semibold hover:bg-[#1a1a1a] transition-colors shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            Novo Perfume
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-black/[0.06] shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#6B5F4F]">
              Faturamento Total
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#D4AF37]/15 text-[#856817] flex items-center justify-center">
              <Banknote className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-[#0B0B0B] tabular-nums">
            {formatShortKz(totalRevenue)}
          </p>
          <div className="mt-2 flex items-center justify-between text-xs text-[#6B5F4F]">
            <span className="tabular-nums">{formatKz(totalRevenue)}</span>
            {avgTicket > 0 && (
              <span className="text-[11px] font-medium text-[#0B0B0B]">
                Ticket {formatShortKz(avgTicket)}
              </span>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-black/[0.06] shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#6B5F4F]">
              Vendas Registadas
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-[#0B0B0B] tabular-nums">
            {totalSales}
          </p>
          <p className="mt-2 text-xs text-[#6B5F4F]">
            {sales.filter((s) => s.status === "PENDING").length} pendentes de confirmação
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-black/[0.06] shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#6B5F4F]">
              Produtos no Catálogo
            </span>
            <div className="w-9 h-9 rounded-xl bg-neutral-100 text-[#0B0B0B] flex items-center justify-center">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-[#0B0B0B] tabular-nums">
            {totalProducts}
          </p>
          <p className="mt-2 text-xs text-[#6B5F4F]">
            {activeProducts} visíveis na loja pública
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-black/[0.06] shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#6B5F4F]">
              Atenção de Estoque
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-[#0B0B0B] tabular-nums">
            {lowStock.length}
          </p>
          <p className="mt-2 text-xs text-[#6B5F4F]">
            <span className="text-rose-600 font-medium">
              {outOfStock.length} esgotado(s)
            </span>{" "}
            · {lowOnly.length} abaixo do mínimo
          </p>
        </div>
      </div>

      {/* Analytics Row: 7-Day Revenue Chart + Top Sellers */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Revenue Bar Chart */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-black/[0.06] shadow-[0_1px_3px_rgba(0,0,0,0.03)] p-5 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[#0B0B0B] inline-flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#856817]" />
                Faturamento (Últimos 7 dias)
              </h2>
              <p className="text-xs text-[#6B5F4F] mt-0.5">
                Evolução diária de vendas confirmadas em Kz
              </p>
            </div>
            <span className="text-xs font-semibold text-[#856817] tabular-nums">
              {formatKz(days.reduce((s, d) => s + d.total, 0))}
            </span>
          </div>

          <div className="h-44 flex items-end justify-between gap-2 sm:gap-3 pt-4">
            {days.map((day) => {
              const heightPct =
                day.total > 0
                  ? Math.max(12, Math.round((day.total / maxDayRevenue) * 100))
                  : 4;
              return (
                <div
                  key={day.key}
                  className="flex-1 flex flex-col items-center gap-2 h-full justify-end group"
                >
                  <span className="text-[10px] font-semibold text-[#6B5F4F] tabular-nums opacity-80 group-hover:text-[#0B0B0B]">
                    {day.total > 0 ? formatShortKz(day.total) : "—"}
                  </span>
                  <div className="w-full max-w-12 flex-1 flex items-end">
                    <div
                      style={{ height: `${heightPct}%` }}
                      title={`${day.label}: ${formatKz(day.total)}`}
                      className={`w-full rounded-t-lg transition-all ${
                        day.total > 0
                          ? "bg-[#0B0B0B] group-hover:bg-[#D4AF37]"
                          : "bg-slate-100"
                      }`}
                    />
                  </div>
                  <span className="text-[11px] text-[#6B5F4F] tabular-nums">
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top Sellers Ranking */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-black/[0.06] shadow-[0_1px_3px_rgba(0,0,0,0.03)] overflow-hidden">
          <div className="px-5 py-4 border-b border-black/[0.05] flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#0B0B0B] inline-flex items-center gap-2">
              <Award className="w-4 h-4 text-[#856817]" />
              Perfumes Mais Vendidos
            </h2>
            <Link
              href="/admin/vendas"
              className="text-xs font-medium text-[#856817] hover:text-[#0B0B0B]"
            >
              Relatório
            </Link>
          </div>
          <div className="p-5">
            {topSellers.length === 0 ? (
              <p className="text-xs text-[#6B5F4F] py-10 text-center">
                O ranking será preenchido automaticamente conforme as vendas forem registadas.
              </p>
            ) : (
              <div className="divide-y divide-black/[0.05]">
                {topSellers.map((item, idx) => (
                  <div
                    key={`${item.name}-${idx}`}
                    className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-6 h-6 rounded-full bg-[#0B0B0B] text-[#D4AF37] text-[11px] font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#0B0B0B] truncate">
                          {item.name}
                        </p>
                        <p className="text-xs text-[#6B5F4F]">
                          {item.volume} · {item.units}{" "}
                          {item.units === 1 ? "unidade" : "unidades"}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[#0B0B0B] tabular-nums shrink-0">
                      {formatKz(item.revenue)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Stock Health Bar */}
      <div className="bg-white rounded-2xl p-5 border border-black/[0.06] shadow-[0_1px_3px_rgba(0,0,0,0.03)] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-[#0B0B0B]">
              Saúde do Inventário
            </h2>
            <p className="text-xs text-[#6B5F4F]">
              Distribuição atual dos {totalProducts} perfumes cadastrados
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs text-[#6B5F4F]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              Normal ({healthyStock.length})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              Baixo ({lowOnly.length})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
              Esgotado ({outOfStock.length})
            </span>
          </div>
        </div>
        <div className="h-2.5 w-full rounded-full bg-[#F7F6F3] overflow-hidden flex">
          <div style={{ width: `${healthyPct}%` }} className="bg-emerald-500" />
          <div style={{ width: `${lowPct}%` }} className="bg-amber-400" />
          <div style={{ width: `${outPct}%` }} className="bg-red-500" />
        </div>
      </div>

      {/* Alerts + Recent Sales */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-black/[0.06] shadow-[0_1px_3px_rgba(0,0,0,0.03)] overflow-hidden">
          <div className="px-5 py-4 border-b border-black/[0.05] flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#0B0B0B]">
              Alertas de Estoque
            </h2>
            <Link
              href="/admin/estoque"
              className="text-xs font-medium text-[#856817] hover:text-[#0B0B0B] inline-flex items-center gap-1"
            >
              Gerir estoque <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="p-5">
            {lowStock.length === 0 ? (
              <div className="py-6 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
                <p className="text-sm font-medium text-[#0B0B0B]">
                  Estoque saudável
                </p>
              </div>
            ) : (
              <div className="divide-y divide-black/[0.05]">
                {lowStock.slice(0, 6).map((p) => (
                  <div
                    key={p.id}
                    className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={
                          parseImages(p.images)[0] ||
                          "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=120&q=60"
                        }
                        alt={p.name}
                        className="w-10 h-10 rounded-lg object-cover bg-[#0B0B0B] shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#0B0B0B] truncate">
                          {p.brand.name} {p.name}
                        </p>
                        <p className="text-xs text-[#6B5F4F]">SKU: {p.sku}</p>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 text-xs font-semibold ${
                        p.stock === 0 ? "text-rose-600" : "text-amber-700"
                      }`}
                    >
                      {p.stock === 0
                        ? "Esgotado"
                        : `${p.stock} un. (mín ${p.minStock})`}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-black/[0.06] shadow-[0_1px_3px_rgba(0,0,0,0.03)] overflow-hidden">
          <div className="px-5 py-4 border-b border-black/[0.05] flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#0B0B0B]">
              Últimas Vendas
            </h2>
            <Link
              href="/admin/vendas"
              className="text-xs font-medium text-[#856817] hover:text-[#0B0B0B] inline-flex items-center gap-1"
            >
              Ver todas <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="p-5">
            {recentSales.length === 0 ? (
              <p className="text-sm text-[#6B5F4F] py-6 text-center">
                Ainda não existem vendas registadas.
              </p>
            ) : (
              <div className="divide-y divide-black/[0.05]">
                {recentSales.map((s) => (
                  <div
                    key={s.id}
                    className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-semibold text-[#0B0B0B]">
                          {s.customerName}
                        </p>
                        <span
                          className={`text-[11px] font-semibold ${
                            STATUS_BADGE_STYLES[s.status] || "text-neutral-600"
                          }`}
                        >
                          · {SALE_STATUS_LABELS[s.status] || s.status}
                        </span>
                      </div>
                      <p className="text-xs text-[#6B5F4F]">
                        {s.code} · {s.items.length}{" "}
                        {s.items.length === 1 ? "item" : "itens"} ·{" "}
                        {formatDateAO(s.createdAt)}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-[#0B0B0B] tabular-nums shrink-0">
                      {formatKz(s.total)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* WhatsApp Leads + Audit Log */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-black/[0.06] shadow-[0_1px_3px_rgba(0,0,0,0.03)] overflow-hidden">
          <div className="px-5 py-4 border-b border-black/[0.05] flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#0B0B0B] inline-flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-emerald-600" />
              Interesses Recentes (WhatsApp)
            </h2>
            <Link
              href="/admin/vendas"
              className="text-xs font-medium text-[#856817] hover:text-[#0B0B0B]"
            >
              Converter em Venda
            </Link>
          </div>
          <div className="p-5">
            {recentLeads.length === 0 ? (
              <div className="py-8 text-center space-y-3">
                <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-[#0B0B0B]">
                    Aguardando primeiros pedidos pelo WhatsApp
                  </p>
                  <p className="text-xs text-[#6B5F4F] max-w-xs mx-auto">
                    Cada clique na loja é registado aqui e pode ser convertido em venda com 1 clique.
                  </p>
                </div>
                <Link
                  href="/catalogo"
                  target="_blank"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#856817] hover:text-[#0B0B0B]"
                >
                  Abrir catálogo da loja <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-black/[0.05]">
                {recentLeads.map((lead) => (
                  <div
                    key={lead.id}
                    className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3 text-sm"
                  >
                    <div>
                      <p className="font-medium text-[#0B0B0B]">
                        {lead.productName} × {lead.quantity}
                      </p>
                      <p className="text-xs text-[#6B5F4F]">
                        {formatDateAO(lead.createdAt)}
                        {lead.convertedSaleId ? " · Convertido em venda" : ""}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-[#856817] tabular-nums">
                      {formatKz(lead.totalPrice)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-black/[0.06] shadow-[0_1px_3px_rgba(0,0,0,0.03)] overflow-hidden">
          <div className="px-5 py-4 border-b border-black/[0.05] flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#0B0B0B] inline-flex items-center gap-2">
              <History className="w-4 h-4 text-[#856817]" />
              Histórico Administrativo
            </h2>
            <Link
              href="/admin/configuracoes"
              className="text-xs font-medium text-[#856817] hover:text-[#0B0B0B] inline-flex items-center gap-1"
            >
              Ver completo <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="p-5">
            <div className="space-y-4">
              {recentAudit.map((log) => (
                <div key={log.id} className="flex items-start gap-3 text-xs">
                  <span className="mt-1.5 w-2 h-2 rounded-full bg-[#D4AF37] shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#0B0B0B]">
                        {log.action}
                      </span>
                      <span className="text-[11px] text-[#6B5F4F] shrink-0 tabular-nums">
                        {formatDateAO(log.createdAt)}
                      </span>
                    </div>
                    <p className="text-[#6B5F4F] mt-0.5 line-clamp-2">
                      {log.adminName}: {log.details}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
