import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  ShieldCheck,
  Truck,
  MessageCircle,
  CreditCard,
  Sparkles,
  Tag,
  MapPin,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import {
  getActiveBanners,
  getActiveBrands,
  getActiveCategories,
  getActiveDeliveryZones,
  getStoreSettings,
} from "@/lib/store-data";
import { HeroCarousel } from "@/components/store/HeroCarousel";
import { ProductCard } from "@/components/store/ProductCard";
import { ScrollReveal } from "@/components/store/ScrollReveal";
import { formatKz } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [
    settings,
    banners,
    categories,
    brands,
    deliveryZones,
    bestsellers,
    promos,
    newest,
  ] = await Promise.all([
    getStoreSettings(),
    getActiveBanners(),
    getActiveCategories(),
    getActiveBrands(),
    getActiveDeliveryZones(),
    prisma.product.findMany({
      where: { isActive: true, deletedAt: null, isBestseller: true },
      include: {
        brand: { select: { name: true } },
        category: { select: { name: true } },
      },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
      take: 4,
    }),
    prisma.product.findMany({
      where: {
        isActive: true,
        deletedAt: null,
        promoPrice: { not: null },
      },
      include: {
        brand: { select: { name: true } },
        category: { select: { name: true } },
      },
      orderBy: { updatedAt: "desc" },
      take: 4,
    }),
    prisma.product.findMany({
      where: { isActive: true, deletedAt: null, isNew: true },
      include: {
        brand: { select: { name: true } },
        category: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 4,
    }),
  ]);

  const marqueeBrands = brands.length > 0 ? [...brands, ...brands] : [];

  return (
    <div className="overflow-x-clip">
      {/* 1. Hero Banner */}
      <HeroCarousel banners={banners} whatsappNumber={settings.whatsappNumber} />

      {/* 1.5 Luxury Brands Ribbon */}
      {marqueeBrands.length > 0 && (
        <section
          aria-label="Marcas disponíveis"
          className="bg-[#111110] border-b border-[#D4AF37]/20 py-4 overflow-hidden"
        >
          <div className="animate-ls-marquee items-center gap-12 px-6">
            {marqueeBrands.map((brand, idx) => (
              <Link
                key={`${brand.id}-${idx}`}
                href={`/catalogo?marca=${brand.slug}`}
                className="inline-flex items-center gap-12 text-xs sm:text-sm uppercase tracking-[0.34em] text-[#F8F5EC]/65 hover:text-[#D4AF37] transition-colors whitespace-nowrap"
              >
                <span>{brand.name}</span>
                <span className="w-1 h-1 rounded-full bg-[#D4AF37]/50" />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 2. Categorias */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-22">
        <ScrollReveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-[#856817] font-semibold">
                Curadoria Olfativa
              </p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#0B0B0B] mt-1">
                Explore por Categoria
              </h2>
            </div>
            <Link
              href="/catalogo"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#856817] hover:text-[#0B0B0B] transition-colors"
            >
              Ver todo o catálogo
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {categories.map((cat, idx) => (
            <ScrollReveal key={cat.id} delayMs={idx * 75}>
              <Link
                href={`/catalogo?categoria=${cat.slug}`}
                className="group relative h-72 rounded-2xl overflow-hidden bg-[#0B0B0B] border border-[#D4AF37]/20 hover:border-[#D4AF37]/70 flex items-end p-6 shadow-md hover:shadow-xl transition-all duration-300"
              >
                {cat.imageUrl && (
                  <img
                    src={cat.imageUrl}
                    alt={cat.name}
                    className="absolute inset-0 w-full h-full object-cover opacity-55 group-hover:scale-108 group-hover:opacity-70 transition-all duration-700"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0B] via-[#0B0B0B]/45 to-transparent" />
                <div className="relative z-10 w-full transition-transform duration-300 group-hover:-translate-y-1">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-[#D4AF37] font-medium">
                    {cat._count.products} fragrâncias
                  </p>
                  <h3 className="font-display text-2xl font-medium text-[#F8F5EC] mt-0.5">
                    {cat.name}
                  </h3>
                  {cat.description && (
                    <p className="text-xs text-[#F8F5EC]/75 mt-1 line-clamp-2">
                      {cat.description}
                    </p>
                  )}
                </div>
              </Link>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* 3. Mais Vendidos */}
      {bestsellers.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <ScrollReveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.28em] text-[#856817] font-semibold">
                  <Sparkles className="w-3.5 h-3.5" />
                  Preferidos em Angola
                </p>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#0B0B0B] mt-1">
                  Mais Vendidos
                </h2>
              </div>
              <Link
                href="/catalogo?ordenar=bestseller"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#856817] hover:text-[#0B0B0B]"
              >
                Ver todos
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {bestsellers.map((product, idx) => (
              <ScrollReveal key={product.id} delayMs={idx * 75}>
                <ProductCard product={product} />
              </ScrollReveal>
            ))}
          </div>
        </section>
      )}

      {/* 4. Promoções */}
      {promos.length > 0 && (
        <section className="relative bg-[#0B0B0B] text-[#F8F5EC] py-18 sm:py-24 my-12 overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(212,175,55,0.12),transparent_55%)]"
          />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <ScrollReveal>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.28em] text-[#D4AF37] font-medium">
                    <Tag className="w-3.5 h-3.5" />
                    Condições Especiais
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F8F5EC] mt-1">
                    Perfumes em Promoção
                  </h2>
                </div>
                <Link
                  href="/catalogo?promo=true"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#D4AF37] hover:text-[#E6C766]"
                >
                  Ver todas as promoções
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </ScrollReveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {promos.map((product, idx) => (
                <ScrollReveal key={product.id} delayMs={idx * 75}>
                  <ProductCard product={product} />
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. Novidades */}
      {newest.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
          <ScrollReveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs uppercase tracking-[0.28em] text-[#856817] font-semibold">
                  Recém-Chegados
                </p>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#0B0B0B] mt-1">
                  Lançamentos & Novidades
                </h2>
              </div>
              <Link
                href="/catalogo?ordenar=newest"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#856817] hover:text-[#0B0B0B]"
              >
                Ver novidades
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {newest.map((product, idx) => (
              <ScrollReveal key={product.id} delayMs={idx * 75}>
                <ProductCard product={product} />
              </ScrollReveal>
            ))}
          </div>
        </section>
      )}

      {/* 6. Vantagens da Loja */}
      <section className="bg-[#EFE9DA] border-y border-[#6B5F4F]/15 py-18 sm:py-22">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="text-center max-w-2xl mx-auto mb-12">
              <p className="text-xs uppercase tracking-[0.28em] text-[#856817] font-semibold">
                Porquê escolher a LS Perfumes
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B0B0B] mt-1">
                Experiência Premium, Compra Simples
              </h2>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: ShieldCheck,
                title: "100% Originais",
                desc: "Fragrâncias autênticas selecionadas com garantia de procedência e selo de qualidade.",
              },
              {
                icon: MessageCircle,
                title: "Pedido pelo WhatsApp",
                desc: "Sem cadastros longos. Monte o carrinho e conclua diretamente com a nossa equipa.",
              },
              {
                icon: Truck,
                title: "Entregas em Angola",
                desc: "Entrega rápida em Luanda (mesmo dia ou 24h) e envios seguros para todas as províncias.",
              },
              {
                icon: CreditCard,
                title: "Pagamento em Kz",
                desc: "MULTICAIXA Express, Transferência Bancária ou Pagamento na Entrega em Luanda.",
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <ScrollReveal key={item.title} delayMs={idx * 80}>
                  <div className="h-full bg-[#F8F5EC] rounded-2xl p-6 border border-[#6B5F4F]/15 hover:border-[#D4AF37]/60 hover:-translate-y-1 transition-all duration-300 space-y-3">
                    <div className="w-11 h-11 rounded-xl bg-[#0B0B0B] text-[#D4AF37] flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-display text-xl font-semibold text-[#0B0B0B]">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#6B5F4F] leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. Zonas de Entrega em Angola */}
      {deliveryZones.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-18">
          <ScrollReveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.28em] text-[#856817] font-semibold">
                  <MapPin className="w-3.5 h-3.5" />
                  Logística Nacional
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B0B0B] mt-1">
                  Taxas e Prazos de Entrega
                </h2>
              </div>
              <Link
                href="/sobre#entregas"
                className="text-sm font-semibold text-[#856817] hover:text-[#0B0B0B]"
              >
                Ver condições completas →
              </Link>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {deliveryZones.map((zone, idx) => (
              <ScrollReveal key={zone.id} delayMs={idx * 70}>
                <div className="h-full bg-white rounded-2xl p-5 border border-[#6B5F4F]/15 hover:border-[#D4AF37]/60 hover:shadow-md transition-all duration-300 flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-medium text-[#0B0B0B] text-sm sm:text-base">
                        {zone.name}
                      </h3>
                      {zone.isPickup && (
                        <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-[#D4AF37]/20 text-[#0B0B0B] font-semibold">
                          Levantamento
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#6B5F4F]">
                      Prazo estimado:{" "}
                      <strong className="text-[#0B0B0B]">
                        {zone.estimatedTime}
                      </strong>
                    </p>
                    {zone.notes && (
                      <p className="text-xs text-[#6B5F4F]">{zone.notes}</p>
                    )}
                  </div>
                  <span className="shrink-0 font-semibold text-sm sm:text-base text-[#0B0B0B] tabular-nums">
                    {zone.price === 0 ? "Grátis" : formatKz(zone.price)}
                  </span>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
