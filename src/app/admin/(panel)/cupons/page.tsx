"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2, Ticket } from "lucide-react";
import { formatDateAO, formatKz } from "@/lib/format";

interface CouponRow {
  id: string;
  code: string;
  description: string | null;
  discountType: "PERCENT" | "FIXED";
  discountValue: number;
  minOrderAmount: number | null;
  maxUses: number | null;
  usedCount: number;
  expiresAt: string | null;
  isActive: boolean;
}

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<CouponRow[]>([]);
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [discountType, setDiscountType] = useState<"PERCENT" | "FIXED">("PERCENT");
  const [discountValue, setDiscountValue] = useState("10");
  const [minOrderAmount, setMinOrderAmount] = useState("50000");
  const [maxUses, setMaxUses] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [feedback, setFeedback] = useState("");

  async function load() {
    const res = await fetch("/api/admin/coupons");
    const data = await res.json();
    setCoupons(data.coupons || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function createCoupon(e: React.FormEvent) {
    e.preventDefault();
    setFeedback("");
    const res = await fetch("/api/admin/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code,
        description,
        discountType,
        discountValue: Number(discountValue),
        minOrderAmount: minOrderAmount ? Number(minOrderAmount) : null,
        maxUses: maxUses ? Number(maxUses) : null,
        expiresAt: expiresAt || null,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error || "Erro ao criar cupom.");
      return;
    }
    setCode("");
    setDescription("");
    setMaxUses("");
    setExpiresAt("");
    setFeedback("Cupom criado com sucesso.");
    load();
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#856817] font-semibold">
          Campanhas & Promoções
        </p>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0B0B0B]">
          Cupons de Desconto
        </h1>
      </div>

      {feedback && (
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-[#0B0B0B]">
          {feedback}
        </div>
      )}

      {/* Create Form */}
      <form
        onSubmit={createCoupon}
        className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4 text-sm shadow-[0_1px_3px_rgba(0,0,0,0.03)]"
      >
        <h2 className="text-sm font-semibold text-[#0B0B0B] inline-flex items-center gap-2">
          <Ticket className="w-4 h-4 text-[#856817]" />
          Novo Cupom Promocional
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            required
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="Código (ex.: NATAL15) *"
            className="px-3.5 py-2.5 rounded-xl bg-slate-50/70 border border-slate-200 uppercase focus:bg-white focus:border-[#0B0B0B] focus:outline-none"
          />
          <select
            value={discountType}
            onChange={(e) =>
              setDiscountType(e.target.value as "PERCENT" | "FIXED")
            }
            className="px-3.5 py-2.5 rounded-xl bg-slate-50/70 border border-slate-200 focus:bg-white focus:border-[#0B0B0B] focus:outline-none"
          >
            <option value="PERCENT">Percentagem (%)</option>
            <option value="FIXED">Valor Fixo (Kz)</option>
          </select>
          <input
            type="number"
            required
            min={1}
            value={discountValue}
            onChange={(e) => setDiscountValue(e.target.value)}
            placeholder={discountType === "PERCENT" ? "Ex.: 10 (%)" : "Ex.: 5000 (Kz)"}
            className="px-3.5 py-2.5 rounded-xl bg-slate-50/70 border border-slate-200 focus:bg-white focus:border-[#0B0B0B] focus:outline-none"
          />
          <input
            type="number"
            min={0}
            value={minOrderAmount}
            onChange={(e) => setMinOrderAmount(e.target.value)}
            placeholder="Pedido mínimo em Kz (opcional)"
            className="px-3.5 py-2.5 rounded-xl bg-slate-50/70 border border-slate-200 focus:bg-white focus:border-[#0B0B0B] focus:outline-none"
          />
          <input
            type="number"
            min={1}
            value={maxUses}
            onChange={(e) => setMaxUses(e.target.value)}
            placeholder="Limite de usos (opcional)"
            className="px-3.5 py-2.5 rounded-xl bg-slate-50/70 border border-slate-200 focus:bg-white focus:border-[#0B0B0B] focus:outline-none"
          />
          <input
            type="date"
            value={expiresAt}
            onChange={(e) => setExpiresAt(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-slate-50/70 border border-slate-200 focus:bg-white focus:border-[#0B0B0B] focus:outline-none"
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Descrição interna / campanha (opcional)"
            className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-50/70 border border-slate-200 focus:bg-white focus:border-[#0B0B0B] focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0B0B0B] text-[#D4AF37] text-xs font-semibold hover:bg-[#1a1a1a] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Criar Cupom
          </button>
        </div>
      </form>

      {/* Coupons List */}
      <div className="bg-white border border-slate-200/80 rounded-2xl overflow-x-auto shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200/80 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="py-3.5 px-5">Código</th>
              <th className="py-3.5 px-4">Desconto</th>
              <th className="py-3.5 px-4">Regras</th>
              <th className="py-3.5 px-4">Usos</th>
              <th className="py-3.5 px-4">Estado</th>
              <th className="py-3.5 px-5 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {coupons.map((c) => (
              <tr key={c.id} className="hover:bg-slate-50/60">
                <td className="py-3.5 px-5">
                  <p className="font-mono font-bold text-[#0B0B0B]">{c.code}</p>
                  {c.description && (
                    <p className="text-xs text-slate-500">{c.description}</p>
                  )}
                </td>
                <td className="py-3.5 px-4 font-semibold text-[#856817] tabular-nums">
                  {c.discountType === "PERCENT"
                    ? `${c.discountValue}%`
                    : formatKz(c.discountValue)}
                </td>
                <td className="py-3.5 px-4 text-xs text-slate-500 space-y-0.5">
                  <p>
                    Mínimo:{" "}
                    {c.minOrderAmount ? formatKz(c.minOrderAmount) : "Sem mínimo"}
                  </p>
                  {c.expiresAt && <p>Expira: {formatDateAO(c.expiresAt)}</p>}
                </td>
                <td className="py-3.5 px-4 text-xs font-medium tabular-nums">
                  {c.usedCount}
                  {c.maxUses ? ` / ${c.maxUses}` : ""}
                </td>
                <td className="py-3.5 px-4">
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/admin/coupons/${c.id}`, {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ isActive: !c.isActive }),
                      });
                      load();
                    }}
                    className={`text-xs font-semibold cursor-pointer ${
                      c.isActive ? "text-emerald-700" : "text-slate-400"
                    }`}
                  >
                    {c.isActive ? "Ativo" : "Inativo"}
                  </button>
                </td>
                <td className="py-3.5 px-5 text-right">
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/admin/coupons/${c.id}`, {
                        method: "DELETE",
                      });
                      load();
                    }}
                    className="p-2 text-slate-400 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
