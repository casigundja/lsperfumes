"use client";

import React, { useEffect, useState } from "react";
import {
  Plus,
  Trash2,
  MessageCircle,
  Printer,
  ArrowRightCircle,
  CheckCircle2,
  X,
} from "lucide-react";
import {
  buildWhatsAppReceiptMessage,
  buildWhatsAppUrl,
  formatDateAO,
  formatKz,
  PAYMENT_METHOD_LABELS,
  SALE_STATUS_LABELS,
} from "@/lib/format";

interface ProductOption {
  id: string;
  name: string;
  volume: string;
  price: number;
  promoPrice: number | null;
  stock: number;
  brand: { name: string };
}

interface SaleItemRow {
  id: string;
  productName: string;
  productVolume: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

interface SaleRow {
  id: string;
  code: string;
  customerName: string;
  customerPhone: string;
  customerLocation: string | null;
  deliveryZone: string | null;
  deliveryFee: number;
  couponCode: string | null;
  discountAmount: number;
  paymentMethod: string;
  status: string;
  subtotal: number;
  total: number;
  notes: string | null;
  createdAt: string;
  items: SaleItemRow[];
}

interface LeadRow {
  id: string;
  productId: string | null;
  productName: string;
  quantity: number;
  totalPrice: number;
  itemsJson: string | null;
  convertedSaleId: string | null;
  createdAt: string;
}

const STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

export default function AdminSalesPage() {
  const [sales, setSales] = useState<SaleRow[]>([]);
  const [leads, setLeads] = useState<LeadRow[]>([]);
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [paymentInfo, setPaymentInfo] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [activeLeadId, setActiveLeadId] = useState<string | null>(null);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("+244 ");
  const [customerLocation, setCustomerLocation] = useState("Luanda");
  const [deliveryFee, setDeliveryFee] = useState("2500");
  const [couponCode, setCouponCode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("MULTICAIXA_EXPRESS");
  const [status, setStatus] = useState("CONFIRMED");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<Array<{ productId: string; quantity: number }>>([]);
  const [receiptSale, setReceiptSale] = useState<SaleRow | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    const [sRes, pRes, lRes, cfgRes] = await Promise.all([
      fetch("/api/admin/sales"),
      fetch("/api/admin/products"),
      fetch("/api/whatsapp-leads"),
      fetch("/api/admin/settings"),
    ]);
    const [sData, pData, lData, cfgData] = await Promise.all([
      sRes.json(),
      pRes.json(),
      lRes.json(),
      cfgRes.json(),
    ]);
    setSales(sData.sales || []);
    const available: ProductOption[] = (pData.products || []).filter(
      (p: ProductOption) => p.stock > 0
    );
    setProducts(available);
    setLeads(lData.leads || []);
    setPaymentInfo(cfgData.settings?.paymentMethodsInfo || "");
    if (items.length === 0 && available[0]) {
      setItems([{ productId: available[0].id, quantity: 1 }]);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function convertLeadToSale(lead: LeadRow) {
    setError("");
    setActiveLeadId(lead.id);
    setNotes(`Convertido do interesse WhatsApp (${lead.productName})`);

    let prefilled: Array<{ productId: string; quantity: number }> = [];
    let leadCoupon = "";

    if (lead.itemsJson) {
      try {
        const parsed = JSON.parse(lead.itemsJson);
        if (parsed.couponCode) leadCoupon = parsed.couponCode;
        if (Array.isArray(parsed.items)) {
          prefilled = parsed.items
            .filter((i: { productId?: string }) =>
              products.some((p) => p.id === i.productId)
            )
            .map((i: { productId: string; quantity: number }) => ({
              productId: i.productId,
              quantity: Math.max(1, Number(i.quantity) || 1),
            }));
        }
      } catch {
        // Fallback below
      }
    }

    if (
      prefilled.length === 0 &&
      lead.productId &&
      products.some((p) => p.id === lead.productId)
    ) {
      prefilled = [{ productId: lead.productId, quantity: lead.quantity }];
    }

    if (prefilled.length > 0) {
      setItems(prefilled);
    }
    setCouponCode(leadCoupon);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function createSale(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/admin/sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone,
          customerLocation,
          deliveryFee: Number(deliveryFee || 0),
          couponCode: couponCode.trim() || null,
          leadId: activeLeadId,
          paymentMethod,
          status,
          notes,
          items,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Erro ao registar venda.");
        return;
      }
      setShowForm(false);
      setActiveLeadId(null);
      setCustomerName("");
      setCustomerPhone("+244 ");
      setCouponCode("");
      setNotes("");
      load();
    } finally {
      setSaving(false);
    }
  }

  async function updateStatus(saleId: string, nextStatus: string) {
    setError("");
    const res = await fetch(`/api/admin/sales/${saleId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      alert(data.error || "Não foi possível atualizar o estado da venda.");
      return;
    }
    load();
  }

  function sendWhatsAppReceipt(s: SaleRow) {
    const msg = buildWhatsAppReceiptMessage({
      code: s.code,
      customerName: s.customerName,
      statusLabel: SALE_STATUS_LABELS[s.status] || s.status,
      paymentLabel: PAYMENT_METHOD_LABELS[s.paymentMethod] || s.paymentMethod,
      items: s.items,
      subtotal: s.subtotal,
      couponCode: s.couponCode,
      discountAmount: s.discountAmount,
      deliveryFee: s.deliveryFee,
      total: s.total,
      paymentInfo,
    });
    const url = buildWhatsAppUrl(s.customerPhone, msg);
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#856817] font-semibold">
            Operação Comercial · Angola
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0B0B0B]">
            Gestão de Vendas & Pedidos WhatsApp
          </h1>
        </div>
        <button
          type="button"
          onClick={() => {
            setActiveLeadId(null);
            setShowForm((v) => !v);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B0B0B] text-[#D4AF37] text-xs font-semibold hover:bg-[#1a1a1a] cursor-pointer shadow-xs"
        >
          <Plus className="w-4 h-4" />
          {showForm ? "Fechar Formulário" : "Registar Nova Venda"}
        </button>
      </div>

      {/* New Sale Form */}
      {showForm && (
        <form
          onSubmit={createSale}
          className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5 text-sm shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-[#0B0B0B]">
                {activeLeadId
                  ? "Converter Interesse WhatsApp em Venda"
                  : "Nova Venda (baixa automática no estoque)"}
              </h2>
              {activeLeadId && (
                <p className="text-xs text-emerald-700 mt-0.5">
                  Itens pré-preenchidos a partir do clique do cliente na loja.
                </p>
              )}
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-slate-600 font-medium mb-1">
                Nome do Cliente *
              </label>
              <input
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50/70 border border-slate-200 focus:bg-white focus:border-[#0B0B0B] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-600 font-medium mb-1">
                WhatsApp / Telemóvel *
              </label>
              <input
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50/70 border border-slate-200 focus:bg-white focus:border-[#0B0B0B] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-600 font-medium mb-1">
                Localização / Morada
              </label>
              <input
                value={customerLocation}
                onChange={(e) => setCustomerLocation(e.target.value)}
                placeholder="Talatona, Luanda"
                className="w-full px-3 py-2 rounded-xl bg-slate-50/70 border border-slate-200 focus:bg-white focus:border-[#0B0B0B] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-600 font-medium mb-1">
                Forma de Pagamento
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50/70 border border-slate-200 focus:bg-white focus:border-[#0B0B0B] focus:outline-none"
              >
                {Object.entries(PAYMENT_METHOD_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-600 font-medium mb-1">
                Estado Inicial
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50/70 border border-slate-200 focus:bg-white focus:border-[#0B0B0B] focus:outline-none"
              >
                {STATUSES.filter((s) => s !== "CANCELLED").map((s) => (
                  <option key={s} value={s}>
                    {SALE_STATUS_LABELS[s]}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs text-slate-600 font-medium mb-1">
                  Entrega (Kz)
                </label>
                <input
                  type="number"
                  min={0}
                  value={deliveryFee}
                  onChange={(e) => setDeliveryFee(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50/70 border border-slate-200 focus:bg-white focus:border-[#0B0B0B] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 font-medium mb-1">
                  Cupom (opcional)
                </label>
                <input
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="BEMVINDO10"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50/70 border border-slate-200 uppercase focus:bg-white focus:border-[#0B0B0B] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Items */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs uppercase tracking-wider font-semibold text-[#856817]">
                Perfumes do Pedido
              </label>
              {products[0] && (
                <button
                  type="button"
                  onClick={() =>
                    setItems((prev) => [
                      ...prev,
                      { productId: products[0].id, quantity: 1 },
                    ])
                  }
                  className="text-xs font-medium text-[#856817] hover:underline cursor-pointer"
                >
                  + Adicionar outro perfume
                </button>
              )}
            </div>

            {items.map((item, idx) => (
              <div key={idx} className="flex gap-2">
                <select
                  value={item.productId}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((row, i) =>
                        i === idx ? { ...row, productId: e.target.value } : row
                      )
                    )
                  }
                  className="flex-1 px-3 py-2 rounded-xl bg-slate-50/70 border border-slate-200"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.brand.name} {p.name} ({p.volume}) —{" "}
                      {formatKz(p.promoPrice ?? p.price)} · Disp: {p.stock}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={1}
                  value={item.quantity}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((row, i) =>
                        i === idx
                          ? { ...row, quantity: Number(e.target.value) }
                          : row
                      )
                    )
                  }
                  className="w-20 px-3 py-2 rounded-xl bg-slate-50/70 border border-slate-200"
                />
                {items.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setItems((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div>
            <label className="block text-xs text-slate-600 font-medium mb-1">
              Observações
            </label>
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ex.: Entregar após as 16h, embrulho de oferta..."
              className="w-full px-3 py-2 rounded-xl bg-slate-50/70 border border-slate-200 focus:bg-white focus:border-[#0B0B0B] focus:outline-none"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-xl bg-[#0B0B0B] text-[#D4AF37] text-xs font-semibold hover:bg-[#1a1a1a] cursor-pointer disabled:opacity-60"
            >
              {saving ? "A registar..." : "Confirmar Venda"}
            </button>
          </div>
        </form>
      )}

      {/* Sales Table */}
      <div className="bg-white border border-slate-200/80 rounded-2xl overflow-x-auto shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200/80 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="py-3.5 px-4">Código / Data</th>
              <th className="py-3.5 px-4">Cliente</th>
              <th className="py-3.5 px-4">Itens</th>
              <th className="py-3.5 px-4">Total (Kz)</th>
              <th className="py-3.5 px-4">Estado</th>
              <th className="py-3.5 px-4 text-right">Recibo</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sales.map((s) => (
              <tr key={s.id} className="align-top hover:bg-slate-50/60">
                <td className="py-3.5 px-4">
                  <p className="font-semibold text-[#856817]">{s.code}</p>
                  <p className="text-xs text-slate-500">
                    {formatDateAO(s.createdAt)}
                  </p>
                </td>
                <td className="py-3.5 px-4">
                  <p className="font-medium text-[#0B0B0B]">{s.customerName}</p>
                  <p className="text-xs text-slate-500">{s.customerPhone}</p>
                  {s.customerLocation && (
                    <p className="text-xs text-slate-400">
                      {s.customerLocation}
                    </p>
                  )}
                </td>
                <td className="py-3.5 px-4 text-xs text-[#0B0B0B] space-y-1">
                  {s.items.map((it) => (
                    <p key={it.id}>
                      {it.quantity}× {it.productName} ({it.productVolume})
                    </p>
                  ))}
                  <p className="text-[11px] text-slate-400">
                    {PAYMENT_METHOD_LABELS[s.paymentMethod] || s.paymentMethod}
                  </p>
                </td>
                <td className="py-3.5 px-4 font-semibold text-[#0B0B0B] tabular-nums">
                  {formatKz(s.total)}
                  {s.discountAmount > 0 && (
                    <p className="text-[11px] font-normal text-emerald-700">
                      -{formatKz(s.discountAmount)} ({s.couponCode})
                    </p>
                  )}
                  {s.deliveryFee > 0 && (
                    <p className="text-[11px] font-normal text-slate-500">
                      entrega {formatKz(s.deliveryFee)}
                    </p>
                  )}
                </td>
                <td className="py-3.5 px-4">
                  <select
                    value={s.status}
                    onChange={(e) => updateStatus(s.id, e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs text-[#0B0B0B] focus:border-[#0B0B0B] focus:outline-none"
                  >
                    {STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {SALE_STATUS_LABELS[st]}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="py-3.5 px-4 text-right">
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => sendWhatsAppReceipt(s)}
                      title="Enviar recibo pelo WhatsApp"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      WhatsApp
                    </button>
                    <button
                      type="button"
                      onClick={() => setReceiptSale(s)}
                      title="Ver / Imprimir Recibo"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#856817] hover:underline cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      Recibo
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* WhatsApp Leads with 1-Click Conversion */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-[#0B0B0B] inline-flex items-center gap-2">
            <MessageCircle className="w-4 h-4 text-emerald-600" />
            Interesses pelo WhatsApp (Converter em 1 Clique)
          </h2>
          <span className="text-xs text-slate-500">{leads.length} registos</span>
        </div>

        {leads.length === 0 ? (
          <p className="text-sm text-slate-500">
            Nenhum clique registado ainda. Assim que um cliente clicar em &quot;Comprar no WhatsApp&quot;, aparecerá aqui para conversão rápida.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 text-sm">
            {leads.map((l) => (
              <div
                key={l.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <p className="font-medium text-[#0B0B0B]">
                    {l.productName} × {l.quantity}
                  </p>
                  <p className="text-xs text-slate-500">
                    {formatDateAO(l.createdAt)} ·{" "}
                    <span className="font-semibold text-[#856817] tabular-nums">
                      {formatKz(l.totalPrice)}
                    </span>
                  </p>
                </div>

                {l.convertedSaleId ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="w-4 h-4" />
                    Convertido em venda
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => convertLeadToSale(l)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0B0B0B] text-[#D4AF37] text-xs font-semibold hover:bg-[#1a1a1a] cursor-pointer self-start sm:self-auto"
                  >
                    <ArrowRightCircle className="w-3.5 h-3.5" />
                    Converter em Venda
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Printable Receipt Modal */}
      {receiptSale && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl border border-slate-200">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <p className="font-display text-2xl font-semibold tracking-wider text-[#0B0B0B]">
                  LS PERFUMES
                </p>
                <p className="text-[11px] uppercase tracking-widest text-[#856817]">
                  Comprovativo de Encomenda · {receiptSale.code}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReceiptSale(null)}
                className="text-slate-400 hover:text-[#0B0B0B] cursor-pointer print:hidden"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs space-y-1 text-slate-600">
              <p>
                <strong className="text-[#0B0B0B]">Cliente:</strong>{" "}
                {receiptSale.customerName}
              </p>
              <p>
                <strong className="text-[#0B0B0B]">Contacto:</strong>{" "}
                {receiptSale.customerPhone}
              </p>
              {receiptSale.customerLocation && (
                <p>
                  <strong className="text-[#0B0B0B]">Entrega:</strong>{" "}
                  {receiptSale.customerLocation}
                </p>
              )}
              <p>
                <strong className="text-[#0B0B0B]">Data:</strong>{" "}
                {formatDateAO(receiptSale.createdAt)}
              </p>
              <p>
                <strong className="text-[#0B0B0B]">Pagamento:</strong>{" "}
                {PAYMENT_METHOD_LABELS[receiptSale.paymentMethod]} ·{" "}
                {SALE_STATUS_LABELS[receiptSale.status]}
              </p>
            </div>

            <div className="border-y border-slate-100 py-3 space-y-2 text-xs">
              {receiptSale.items.map((it) => (
                <div key={it.id} className="flex justify-between gap-2">
                  <span>
                    {it.quantity}× {it.productName} ({it.productVolume})
                  </span>
                  <span className="font-semibold tabular-nums">
                    {formatKz(it.lineTotal)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-slate-500">
                <span>Subtotal</span>
                <span className="tabular-nums">
                  {formatKz(receiptSale.subtotal)}
                </span>
              </div>
              {receiptSale.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Desconto ({receiptSale.couponCode})</span>
                  <span className="tabular-nums">
                    -{formatKz(receiptSale.discountAmount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-slate-500">
                <span>Entrega</span>
                <span className="tabular-nums">
                  {receiptSale.deliveryFee === 0
                    ? "Grátis"
                    : formatKz(receiptSale.deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#0B0B0B] pt-2 border-t border-slate-100">
                <span>Total</span>
                <span className="tabular-nums">
                  {formatKz(receiptSale.total)}
                </span>
              </div>
            </div>

            <div className="flex gap-2 pt-2 print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0B0B0B] text-[#D4AF37] text-xs font-semibold cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                Imprimir / PDF
              </button>
              <button
                type="button"
                onClick={() => sendWhatsAppReceipt(receiptSale)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                Enviar WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
