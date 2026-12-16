"use client";

import React, { useEffect, useState } from "react";
import { ArrowDownCircle, ArrowUpCircle, Sliders, CheckCircle2 } from "lucide-react";
import { formatDateAO, STOCK_MOVEMENT_LABELS } from "@/lib/format";

interface StockProduct {
  id: string;
  name: string;
  sku: string;
  volume: string;
  stock: number;
  minStock: number;
  brand: { name: string };
}

interface Movement {
  id: string;
  type: string;
  quantity: number;
  previousStock: number;
  newStock: number;
  reason: string | null;
  createdAt: string;
  product: { name: string; sku: string; volume: string };
  adminUser: { name: string } | null;
}

export default function AdminStockPage() {
  const [products, setProducts] = useState<StockProduct[]>([]);
  const [movements, setMovements] = useState<Movement[]>([]);
  const [productId, setProductId] = useState("");
  const [type, setType] = useState<"IN" | "OUT" | "ADJUSTMENT">("IN");
  const [quantity, setQuantity] = useState("5");
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    const res = await fetch("/api/admin/stock");
    const data = await res.json();
    const list: StockProduct[] = data.products || [];
    setProducts(list);
    setMovements(data.movements || []);
    if (!productId && list[0]) setProductId(list[0].id);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      const res = await fetch("/api/admin/stock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          type,
          quantity: Number(quantity),
          reason,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error || "Erro ao movimentar estoque.");
        return;
      }
      setReason("");
      setMessage("Movimentação registada com sucesso.");
      load();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#856817] font-semibold">
          Inventário em Tempo Real
        </p>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0B0B0B] mt-0.5">
          Controle de Estoque
        </h1>
      </div>

      {/* Movement Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4 shadow-[0_1px_3px_rgba(0,0,0,0.03)]"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#0B0B0B]">
            Registar Entrada, Saída ou Ajuste
          </h2>
          <span className="text-xs text-slate-500">
            Atualização imediata no catálogo
          </span>
        </div>

        {message && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {message}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-sm">
          <select
            required
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
            className="md:col-span-2 px-3.5 py-2.5 rounded-xl bg-slate-50/70 border border-slate-200 text-[#0B0B0B] focus:bg-white focus:border-[#0B0B0B] focus:outline-none transition-colors"
          >
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.brand.name} {p.name} ({p.volume}) — Atual: {p.stock} un.
              </option>
            ))}
          </select>

          <select
            value={type}
            onChange={(e) =>
              setType(e.target.value as "IN" | "OUT" | "ADJUSTMENT")
            }
            className="px-3.5 py-2.5 rounded-xl bg-slate-50/70 border border-slate-200 text-[#0B0B0B] focus:bg-white focus:border-[#0B0B0B] focus:outline-none transition-colors"
          >
            <option value="IN">Entrada (+)</option>
            <option value="OUT">Saída (-)</option>
            <option value="ADJUSTMENT">Ajuste (definir valor exato)</option>
          </select>

          <input
            type="number"
            required
            min={0}
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder="Quantidade"
            className="px-3.5 py-2.5 rounded-xl bg-slate-50/70 border border-slate-200 text-[#0B0B0B] tabular-nums focus:bg-white focus:border-[#0B0B0B] focus:outline-none transition-colors"
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            required
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Motivo (ex.: Reposição de fornecedor, quebra, inventário físico)"
            className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-50/70 border border-slate-200 text-sm text-[#0B0B0B] placeholder:text-slate-400 focus:bg-white focus:border-[#0B0B0B] focus:outline-none transition-colors"
          />
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 rounded-xl bg-[#0B0B0B] text-[#D4AF37] text-xs font-semibold tracking-wide hover:bg-[#1a1a1a] transition-colors cursor-pointer disabled:opacity-60 shadow-xs"
          >
            {saving ? "A registar..." : "Confirmar Movimentação"}
          </button>
        </div>
      </form>

      {/* Current Stock Overview */}
      <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#0B0B0B]">
            Posição Atual por Produto
          </h2>
          <span className="text-xs text-slate-500">
            {products.length} perfumes
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200/80 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="py-3.5 px-6">Perfume</th>
                <th className="py-3.5 px-4">SKU</th>
                <th className="py-3.5 px-4">Estoque Atual</th>
                <th className="py-3.5 px-4">Mínimo</th>
                <th className="py-3.5 px-6 text-right">Situação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map((p) => {
                const isOut = p.stock === 0;
                const isLow = p.stock > 0 && p.stock <= p.minStock;
                return (
                  <tr
                    key={p.id}
                    className="transition-colors hover:bg-slate-50/70"
                  >
                    <td className="py-3.5 px-6 font-medium text-[#0B0B0B]">
                      {p.brand.name} {p.name}{" "}
                      <span className="text-slate-400 font-normal">
                        ({p.volume})
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-mono text-slate-500">
                      {p.sku}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-[#0B0B0B] tabular-nums">
                      {p.stock} un.
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-500 tabular-nums">
                      {p.minStock} un.
                    </td>
                    <td className="py-3.5 px-6 text-right">
                      {isOut ? (
                        <span className="inline-flex items-center gap-1.5 text-rose-600 text-xs font-semibold">
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-600" />
                          Esgotado
                        </span>
                      ) : isLow ? (
                        <span className="inline-flex items-center gap-1.5 text-amber-700 text-xs font-semibold">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                          Estoque Baixo
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-emerald-700 text-xs font-semibold">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          Normal
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Movement History */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
        <h2 className="text-sm font-semibold text-[#0B0B0B]">
          Histórico de Movimentações
        </h2>
        <div className="divide-y divide-slate-100 text-xs">
          {movements.map((m) => (
            <div
              key={m.id}
              className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div className="flex items-start gap-3">
                {m.quantity > 0 ? (
                  <ArrowUpCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : m.quantity < 0 ? (
                  <ArrowDownCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                ) : (
                  <Sliders className="w-4 h-4 text-[#856817] shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="text-sm font-medium text-[#0B0B0B]">
                    {m.product.name}{" "}
                    <span className="text-xs font-mono text-slate-400">
                      ({m.product.sku})
                    </span>{" "}
                    —{" "}
                    <span
                      className={`font-semibold tabular-nums ${
                        m.quantity > 0
                          ? "text-emerald-700"
                          : m.quantity < 0
                          ? "text-rose-700"
                          : "text-[#856817]"
                      }`}
                    >
                      {m.quantity > 0 ? `+${m.quantity}` : m.quantity} un.
                    </span>
                  </p>
                  <p className="text-slate-500 mt-0.5">
                    {STOCK_MOVEMENT_LABELS[m.type] || m.type} · {m.previousStock} →{" "}
                    {m.newStock} un. · {m.reason}
                  </p>
                </div>
              </div>
              <div className="text-slate-400 sm:text-right tabular-nums">
                <p className="text-slate-600 font-medium">
                  {m.adminUser?.name || "Sistema"}
                </p>
                <p>{formatDateAO(m.createdAt)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
