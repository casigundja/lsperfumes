"use client";

import React, { useState } from "react";
import {
  MessageCircle,
  ShoppingBag,
  Minus,
  Plus,
  CheckCircle2,
  AlertTriangle,
  Truck,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  buildWhatsAppOrderMessage,
  buildWhatsAppUrl,
  formatKz,
} from "@/lib/format";
import { useCart } from "@/components/store/CartContext";

interface DeliveryZoneOption {
  id: string;
  name: string;
  price: number;
  estimatedTime: string;
  isPickup: boolean;
}

interface VariantOption {
  id: string;
  volume: string;
  sku: string;
  price: number;
  promoPrice: number | null;
  stock: number;
}

interface ProductDetailClientProps {
  product: {
    id: string;
    name: string;
    sku: string;
    description: string;
    olfactoryNotes: string | null;
    volume: string;
    concentration: string | null;
    price: number;
    promoPrice: number | null;
    stock: number;
    minStock: number;
    images: string[];
    brandName: string;
    categoryName: string;
    variants?: VariantOption[];
  };
  whatsappNumber: string;
  deliveryZones: DeliveryZoneOption[];
}

export function ProductDetailClient({
  product,
  whatsappNumber,
  deliveryZones,
}: ProductDetailClientProps) {
  const { addItem } = useCart();

  const gallery =
    product.images.length > 0
      ? product.images
      : [
          "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=80",
        ];

  const variants = product.variants && product.variants.length > 0 ? product.variants : [];
  const defaultVariantIdx =
    variants.findIndex((v) => v.volume === product.volume) >= 0
      ? variants.findIndex((v) => v.volume === product.volume)
      : 0;

  const [selectedImage, setSelectedImage] = useState(0);
  const [variantIdx, setVariantIdx] = useState(defaultVariantIdx);
  const [quantity, setQuantity] = useState(1);
  const [sending, setSending] = useState(false);

  const activeVariant = variants[variantIdx] || null;
  const activeVolume = activeVariant ? activeVariant.volume : product.volume;
  const activeSku = activeVariant ? activeVariant.sku : product.sku;
  const activePrice = activeVariant ? activeVariant.price : product.price;
  const activePromo = activeVariant ? activeVariant.promoPrice : product.promoPrice;
  const activeStock = activeVariant ? activeVariant.stock : product.stock;

  const isOutOfStock = activeStock <= 0;
  const isLowStock = activeStock > 0 && activeStock <= product.minStock;
  const hasPromo = Boolean(activePromo && activePromo < activePrice);
  const unitPrice = hasPromo ? activePromo! : activePrice;
  const totalPrice = unitPrice * quantity;

  const message = buildWhatsAppOrderMessage({
    productName: product.name,
    brandName: product.brandName,
    volume: activeVolume,
    quantity,
    unitPrice,
  });

  function handleSelectVariant(idx: number) {
    setVariantIdx(idx);
    setQuantity(1);
  }

  function handleAddToCart() {
    if (isOutOfStock) return;
    addItem({
      productId: product.id,
      name: product.name,
      brandName: product.brandName,
      volume: activeVolume,
      sku: activeSku,
      unitPrice,
      quantity,
      maxStock: activeStock,
      image: gallery[0],
    });
  }

  async function handleBuyWhatsApp() {
    setSending(true);
    try {
      await fetch("/api/whatsapp-leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          productName: `${product.brandName} ${product.name} (${activeVolume})`,
          quantity,
          unitPrice,
          totalPrice,
          message,
          itemsJson: JSON.stringify({
            items: [
              {
                productId: product.id,
                name: `${product.brandName} ${product.name}`,
                volume: activeVolume,
                quantity,
                unitPrice,
              },
            ],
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

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
      {/* Gallery */}
      <div className="lg:col-span-6 space-y-4">
        <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-[#141414] border border-[#6B5F4F]/15">
          <img
            src={gallery[selectedImage]}
            alt={`${product.brandName} ${product.name}`}
            className={`w-full h-full object-cover ${
              isOutOfStock ? "opacity-55 grayscale-[40%]" : ""
            }`}
          />
          {hasPromo && !isOutOfStock && (
            <span className="absolute top-4 left-4 px-3 py-1 rounded bg-[#D4AF37] text-[#0B0B0B] text-xs font-semibold uppercase tracking-wider">
              Promoção
            </span>
          )}
          {isOutOfStock && (
            <span className="absolute top-4 left-4 px-3 py-1 rounded bg-[#0B0B0B]/90 text-[#F8F5EC] text-xs font-semibold uppercase tracking-wider border border-white/20">
              Esgotado
            </span>
          )}
        </div>

        {gallery.length > 1 && (
          <div className="flex gap-3 overflow-x-auto pb-1">
            {gallery.map((img, i) => (
              <button
                key={`${img}-${i}`}
                type="button"
                onClick={() => setSelectedImage(i)}
                className={`w-20 h-24 rounded-lg overflow-hidden border-2 shrink-0 cursor-pointer transition-all ${
                  selectedImage === i
                    ? "border-[#D4AF37]"
                    : "border-transparent opacity-70 hover:opacity-100"
                }`}
              >
                <img
                  src={img}
                  alt={`Miniatura ${i + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Product Details & Checkout */}
      <div className="lg:col-span-6 space-y-6">
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-[0.28em] text-[#6B5F4F] font-medium">
            {product.brandName} · {product.categoryName}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#0B0B0B] leading-tight">
            {product.name}
          </h1>
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#6B5F4F]">
            <span>{activeVolume}</span>
            {product.concentration && (
              <>
                <span>•</span>
                <span>{product.concentration}</span>
              </>
            )}
            <span>•</span>
            <span>Ref.: {activeSku}</span>
          </div>
        </div>

        {/* Volume Variants Selector */}
        {variants.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-wider text-[#6B5F4F] font-semibold">
              Escolha o Volume
            </p>
            <div className="flex flex-wrap gap-2.5">
              {variants.map((v, idx) => {
                const selected = idx === variantIdx;
                const vPrice = v.promoPrice ?? v.price;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => handleSelectVariant(idx)}
                    className={`px-4 py-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      selected
                        ? "bg-[#0B0B0B] text-[#F8F5EC] border-[#D4AF37]"
                        : "bg-white text-[#0B0B0B] border-[#6B5F4F]/25 hover:border-[#D4AF37]"
                    }`}
                  >
                    <p className="text-xs font-semibold">{v.volume}</p>
                    <p
                      className={`text-[11px] tabular-nums ${
                        selected ? "text-[#D4AF37]" : "text-[#6B5F4F]"
                      }`}
                    >
                      {formatKz(vPrice)}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Price */}
        <div className="py-4 border-y border-[#6B5F4F]/15 flex items-baseline gap-3">
          <span className="text-3xl font-semibold text-[#0B0B0B] tabular-nums">
            {formatKz(unitPrice)}
          </span>
          {hasPromo && (
            <>
              <span className="text-base text-[#6B5F4F] line-through tabular-nums">
                {formatKz(activePrice)}
              </span>
              <span className="text-xs font-semibold px-2.5 py-1 rounded bg-[#D4AF37]/20 text-[#0B0B0B]">
                Poupe {formatKz(activePrice - unitPrice)}
              </span>
            </>
          )}
        </div>

        {/* Availability */}
        <div>
          {isOutOfStock ? (
            <div className="inline-flex items-center gap-2 text-red-700 text-sm font-medium">
              <AlertTriangle className="w-4 h-4" />
              Volume temporariamente esgotado
            </div>
          ) : isLowStock ? (
            <div className="inline-flex items-center gap-2 text-amber-800 text-sm font-medium">
              <Sparkles className="w-4 h-4" />
              Últimas {activeStock} unidades disponíveis
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 text-emerald-800 text-sm font-medium">
              <CheckCircle2 className="w-4 h-4" />
              Em estoque ({activeStock} unidades disponíveis)
            </div>
          )}
        </div>

        {/* Description */}
        <div className="space-y-3 text-sm sm:text-base text-[#0B0B0B]/85 leading-relaxed">
          <p>{product.description}</p>
          {product.olfactoryNotes && (
            <div className="bg-white rounded-xl p-4 border border-[#6B5F4F]/15">
              <p className="text-xs uppercase tracking-[0.2em] text-[#6B5F4F] font-semibold mb-1.5">
                Pirâmide & Notas Olfativas
              </p>
              <p className="text-sm text-[#0B0B0B]">{product.olfactoryNotes}</p>
            </div>
          )}
        </div>

        {/* Quantity + Cart + WhatsApp CTA */}
        <div className="bg-[#0B0B0B] text-[#F8F5EC] rounded-2xl p-6 space-y-4 border border-[#D4AF37]/30">
          {!isOutOfStock ? (
            <>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-widest text-[#D4AF37]">
                    Quantidade
                  </p>
                  <p className="text-sm text-[#F8F5EC]/75">
                    Total estimado:{" "}
                    <strong className="text-[#F8F5EC] tabular-nums">
                      {formatKz(totalPrice)}
                    </strong>
                  </p>
                </div>

                <div className="inline-flex items-center rounded-lg border border-[#D4AF37]/40 bg-[#141414]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Diminuir quantidade"
                    className="p-2.5 text-[#F8F5EC] hover:text-[#D4AF37] cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center text-sm font-semibold">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) => Math.min(activeStock, q + 1))
                    }
                    aria-label="Aumentar quantidade"
                    className="p-2.5 text-[#F8F5EC] hover:text-[#D4AF37] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl border border-[#D4AF37]/60 text-[#D4AF37] text-sm font-semibold hover:bg-[#D4AF37]/15 transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Adicionar ao Carrinho
                </button>

                <button
                  type="button"
                  onClick={handleBuyWhatsApp}
                  disabled={sending}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#D4AF37] text-[#0B0B0B] text-sm font-semibold hover:bg-[#E6C766] transition-colors cursor-pointer disabled:opacity-60"
                >
                  <MessageCircle className="w-4 h-4" />
                  {sending ? "A abrir..." : "Comprar no WhatsApp"}
                </button>
              </div>

              <p className="text-xs text-[#F8F5EC]/65 text-center">
                Adicione vários perfumes ao carrinho para enviar tudo numa única mensagem com cupom de desconto.
              </p>
            </>
          ) : (
            <div className="space-y-3 text-center">
              <p className="text-sm text-[#F8F5EC]/80">
                Este volume está momentaneamente esgotado. Fale connosco no WhatsApp para reservar a reposição.
              </p>
              <a
                href={buildWhatsAppUrl(
                  whatsappNumber,
                  `Olá, LS Perfumes! Vi que o perfume ${product.brandName} ${product.name} (${activeVolume}) está esgotado. Gostaria de ser avisado quando voltar ao estoque.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl border border-[#D4AF37] text-[#D4AF37] text-sm font-medium hover:bg-[#D4AF37] hover:text-[#0B0B0B] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Avisar-me quando estiver disponível
              </a>
            </div>
          )}
        </div>

        {/* Delivery & Authenticity */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center gap-2 text-xs text-[#6B5F4F]">
            <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
            <span>Garantia de originalidade · Pagamento por MULTICAIXA Express, Transferência ou na Entrega</span>
          </div>

          {deliveryZones.length > 0 && (
            <div className="bg-white rounded-xl p-4 border border-[#6B5F4F]/15 space-y-2.5">
              <p className="inline-flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-[#0B0B0B]">
                <Truck className="w-4 h-4 text-[#D4AF37]" />
                Opções de Entrega em Angola
              </p>
              <div className="divide-y divide-[#6B5F4F]/10 text-xs">
                {deliveryZones.map((zone) => (
                  <div
                    key={zone.id}
                    className="py-2 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-medium text-[#0B0B0B]">{zone.name}</p>
                      <p className="text-[#6B5F4F]">{zone.estimatedTime}</p>
                    </div>
                    <span className="font-semibold text-[#0B0B0B] shrink-0 tabular-nums">
                      {zone.price === 0 ? "Grátis" : formatKz(zone.price)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
