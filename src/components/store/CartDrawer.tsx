"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  X,
  ShoppingBag,
  Minus,
  Plus,
  Trash2,
  MessageCircle,
  Tag,
  Truck,
} from "lucide-react";
import { useCart } from "@/components/store/CartContext";
import {
  buildWhatsAppCartMessage,
  buildWhatsAppUrl,
  formatKz,
} from "@/lib/format";

export function CartDrawer({ whatsappNumber }: { whatsappNumber: string }) {
  const {
    items,
    isOpen,
    setIsOpen,
    updateQuantity,
    removeItem,
    clearCart,
    subtotal,
  } = useCart();

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountAmount: number;
  } | null>(null);
  const [couponError, setCouponError] = useState("");
  const [validatingCoupon, setValidatingCoupon] = useState(false);
  const [sending, setSending] = useState(false);

  if (!isOpen) return null;

  const discountAmount = appliedCoupon
    ? Math.min(subtotal, appliedCoupon.discountAmount)
    : 0;
  const total = Math.max(0, subtotal - discountAmount);

  async function applyCoupon(e: React.FormEvent) {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setValidatingCoupon(true);
    setCouponError("");
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponInput.trim(), subtotal }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAppliedCoupon(null);
        setCouponError(data.error || "Cupom inválido.");
        return;
      }
      setAppliedCoupon({
        code: data.coupon.code,
        discountAmount: data.discountAmount,
      });
      setCouponInput("");
    } finally {
      setValidatingCoupon(false);
    }
  }

  async function handleCheckoutWhatsApp() {
    if (items.length === 0) return;
    setSending(true);

    const message = buildWhatsAppCartMessage({
      items: items.map((i) => ({
        productName: i.name,
        brandName: i.brandName,
        volume: i.volume,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
      })),
      subtotal,
      couponCode: appliedCoupon?.code || null,
      discountAmount,
      total,
    });

    try {
      const summaryName =
        items.length === 1
          ? `${items[0].brandName} ${items[0].name} (${items[0].volume})`
          : `Pedido com ${items.length} perfumes (${items
              .map((i) => i.name)
              .slice(0, 2)
              .join(", ")}${items.length > 2 ? "..." : ""})`;

      await fetch("/api/whatsapp-leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: items[0]?.productId || null,
          productName: summaryName,
          quantity: items.reduce((s, i) => s + i.quantity, 0),
          unitPrice: items[0]?.unitPrice || total,
          totalPrice: total,
          message,
          itemsJson: JSON.stringify({
            couponCode: appliedCoupon?.code || null,
            items: items.map((i) => ({
              productId: i.productId,
              name: `${i.brandName} ${i.name}`,
              volume: i.volume,
              quantity: i.quantity,
              unitPrice: i.unitPrice,
            })),
          }),
        }),
      });
    } catch {
      // Never block WhatsApp redirect
    } finally {
      setSending(false);
      const url = buildWhatsAppUrl(whatsappNumber, message);
      window.open(url, "_blank", "noopener,noreferrer");
    }
  }

  const FREE_SHIPPING_THRESHOLD = 150000;
  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const shippingPct = Math.min(
    100,
    Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100)
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        onClick={() => setIsOpen(false)}
        className="fixed inset-0 bg-black/60 backdrop-blur-xs"
      />

      {/* Drawer */}
      <div className="relative z-10 w-full max-w-md bg-[#F8F5EC] text-[#0B0B0B] h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-6 py-5 bg-[#0B0B0B] text-[#F8F5EC] border-b border-[#D4AF37]/30 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#D4AF37]" />
            <h2 className="font-display text-xl font-medium tracking-wide">
              Minha Sacola ({items.reduce((s, i) => s + i.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Fechar sacola"
            className="p-1.5 rounded-lg text-[#F8F5EC]/70 hover:text-[#D4AF37] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Progress Bar (comportamento clássico Natura) */}
        {items.length > 0 && (
          <div className="px-5 py-3 bg-white border-b border-[#6B5F4F]/15 space-y-2">
            <div className="flex items-center gap-2 text-xs">
              <Truck className="w-4 h-4 text-[#856817] shrink-0" />
              {remainingForFree === 0 ? (
                <span className="font-semibold text-emerald-700">
                  Parabéns! Você ganhou Entrega Grátis em Luanda!
                </span>
              ) : (
                <span className="text-[#0B0B0B]">
                  Faltam{" "}
                  <strong className="text-[#856817] tabular-nums">
                    {formatKz(remainingForFree)}
                  </strong>{" "}
                  para ganhar Entrega Grátis em Luanda
                </span>
              )}
            </div>
            <div className="h-1.5 w-full rounded-full bg-[#EFE9DA] overflow-hidden">
              <div
                style={{ width: `${shippingPct}%` }}
                className={`h-full rounded-full transition-all duration-500 ${
                  remainingForFree === 0 ? "bg-emerald-600" : "bg-[#D4AF37]"
                }`}
              />
            </div>
          </div>
        )}

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {items.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <ShoppingBag className="w-10 h-10 text-[#6B5F4F]/40 mx-auto" />
              <div className="space-y-1">
                <p className="font-display text-2xl text-[#0B0B0B]">
                  Seu carrinho está vazio
                </p>
                <p className="text-xs text-[#6B5F4F]">
                  Adicione um ou mais perfumes para enviar o pedido completo pelo WhatsApp.
                </p>
              </div>
              <Link
                href="/catalogo"
                onClick={() => setIsOpen(false)}
                className="inline-flex px-5 py-2.5 rounded-lg bg-[#0B0B0B] text-[#D4AF37] text-xs font-semibold"
              >
                Explorar Catálogo
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.key}
                className="bg-white rounded-xl p-3.5 border border-[#6B5F4F]/15 flex gap-3.5"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-16 h-20 rounded-lg object-cover bg-[#0B0B0B] shrink-0"
                />
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-widest text-[#6B5F4F]">
                        {item.brandName} · {item.volume}
                      </p>
                      <p className="font-display text-lg font-semibold text-[#0B0B0B] truncate">
                        {item.name}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.key)}
                      aria-label="Remover perfume"
                      className="text-[#6B5F4F] hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="inline-flex items-center rounded-md border border-[#6B5F4F]/25">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.key, item.quantity - 1)
                        }
                        className="p-1.5 hover:text-[#B08D26] cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-7 text-center text-xs font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.key, item.quantity + 1)
                        }
                        className="p-1.5 hover:text-[#B08D26] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="text-sm font-semibold text-[#0B0B0B] tabular-nums">
                      {formatKz(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Checkout */}
        {items.length > 0 && (
          <div className="p-5 bg-white border-t border-[#6B5F4F]/15 space-y-4">
            {/* Coupon */}
            <form onSubmit={applyCoupon} className="space-y-1.5">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 text-[#6B5F4F] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Cupom (ex.: BEMVINDO10)"
                    className="w-full pl-8 pr-3 py-2 rounded-lg border border-[#6B5F4F]/25 text-xs uppercase focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={validatingCoupon}
                  className="px-3.5 py-2 rounded-lg bg-[#0B0B0B] text-[#D4AF37] text-xs font-semibold cursor-pointer disabled:opacity-60"
                >
                  Aplicar
                </button>
              </div>
              {couponError && (
                <p className="text-[11px] text-red-600">{couponError}</p>
              )}
              {appliedCoupon && (
                <div className="flex items-center justify-between text-xs text-emerald-700 font-medium">
                  <span>Cupom {appliedCoupon.code} aplicado!</span>
                  <button
                    type="button"
                    onClick={() => setAppliedCoupon(null)}
                    className="underline text-[11px] cursor-pointer"
                  >
                    Remover
                  </button>
                </div>
              )}
            </form>

            {/* Totals */}
            <div className="space-y-1.5 text-sm border-t border-[#6B5F4F]/10 pt-3">
              <div className="flex justify-between text-xs text-[#6B5F4F]">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatKz(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-xs text-emerald-700 font-medium">
                  <span>Desconto ({appliedCoupon?.code})</span>
                  <span className="tabular-nums">-{formatKz(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold text-[#0B0B0B] pt-1">
                <span>Total estimado</span>
                <span className="tabular-nums">{formatKz(total)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCheckoutWhatsApp}
              disabled={sending}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#D4AF37] text-[#0B0B0B] text-sm font-semibold hover:bg-[#E6C766] transition-colors cursor-pointer disabled:opacity-60"
            >
              <MessageCircle className="w-4 h-4" />
              {sending
                ? "A preparar mensagem..."
                : "Finalizar Pedido no WhatsApp"}
            </button>

            <button
              type="button"
              onClick={clearCart}
              className="w-full text-center text-xs text-[#6B5F4F] hover:text-[#0B0B0B] cursor-pointer"
            >
              Limpar carrinho
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
