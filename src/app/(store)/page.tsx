import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  ShieldCheck,
  Truck,
  MessageCircle,
  Ticket,
  Sparkles,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import {
  getActiveBanners,
  getActiveBrands,
  getActiveCategories,
  getStoreSettings,
} from "@/lib/store-data";
import { HeroCarousel } from "@/components/store/HeroCarousel";
import { TabbedProductShelf } from "@/components/store/TabbedProductShelf";
import { ProductCarouselSection } from "@/components/store/ProductCarouselSection";
import { ScrollReveal } from "@/components/store/ScrollReveal";
import { GiftFinderSection } from "@/components/store/GiftFinderSection";
import { ShortcutCapsules } from "@/components/store/ShortcutCapsules";
import { buildWhatsAppUrl } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, banners, categories, brands, allProducts, promos, newest] =
    await Promise.all([
      getStoreSettings(),
      getActiveBanners(),
      getActiveCategories(),
      getActiveBrands(),
      prisma.product.findMany({
        where: { isActive: true, deletedAt: null },
        include: {
          brand: { select: { name: true } },
          category: { select: { name: true, slug: true } },
        },
        orderBy: [
          { isBestseller: "desc" },
          { featured: "desc" },
          { createdAt: "desc" },
        ],
        take: 16,
      }),
      prisma.product.findMany({
        where: {
          isActive: true,
          deletedAt: null,
          promoPrice: { not: null },
        },
        include: {
          brand: { select: { name: true } },
          category: { select: { name: true, slug: true } },
        },
        orderBy: { updatedAt: "desc" },
        take: 8,
      }),
      prisma.product.findMany({
        where: { isActive: true, deletedAt: null },
        include: {
          brand: { select: { name: true } },
          category: { select: { name: true, slug: true } },
        },
        orderBy: [{ isNew: "desc" }, { createdAt: "desc" }],
        take: 8,
      }),
    ]);

  const marqueeBrands = brands.length > 0 ? [...brands, ...brands] : [];

  const categoryTiles = [
    ...categories.map((c) => ({
      id: c.id,
      name: c.name,
      href: `/catalogo?categoria=${c.slug}`,
      imageUrl: c.imageUrl,
      sub: `${c._count.products} perfumes`,
    })),
    {
      id: "tile-ofertas",
      name: "Ofertas",
      href: "/catalogo?promo=true",
      imageUrl:
        "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=600&q=80",
      sub: "Até 20% OFF",
    },
    {
      id: "tile-novidades",
      name: "Lançamentos",
      href: "/catalogo?ordenar=newest",
      imageUrl:
        "https://images.unsplash.com/photo-1563170351-be82bc888aa4?auto=format&fit=crop&w=600&q=80",
      sub: "Recém-chegados",
    },
  ];

  const vipWaUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    "Olá, LS Perfumes! Quero entrar para a lista VIP e receber lançamentos e cupons exclusivos."
  );

  return (
    <div className="bg-white text-[#0B0B0B] overflow-x-clip">
      {/* 1. Full-Bleed Cinematic Hero Carousel */}
      <HeroCarousel banners={banners} whatsappNumber={settings.whatsappNumber} />

      {/* 1.5 Floating Glowing Shortcut Capsules (idêntico ao Print 2 da Natura em cores LS) */}
      <ShortcutCapsules />

      {/* 2. Airy 4-Column Benefits Strip */}
      <section className="bg-white border-b border-black/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-black/[0.06]">
            {[
              {
                icon: Ticket,
                title: "Cupom BEMVINDO10",
                sub: "10% OFF acima de 50.000 Kz",
              },
              {
                icon: Truck,
                title: "Entrega em Angola",
                sub: "Grátis em Luanda > 150.000 Kz",
              },
              {
                icon: ShieldCheck,
                title: "100% Originais",
                sub: "Procedência e selo garantidos",
              },
              {
                icon: MessageCircle,
                title: "Compra pelo WhatsApp",
                sub: "MULTICAIXA Express ou na entrega",
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className={`flex items-center gap-3 py-2 lg:py-0 ${
                    idx > 0 ? "lg:pl-6" : ""
                  } pr-4`}
                >
                  <Icon className="w-5 h-5 text-[#856817] shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-semibold text-[#0B0B0B] truncate">
                      {item.title}
                    </p>
                    <p className="text-[11px] text-[#6B5F4F] truncate">
                      {item.sub}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Editorial Portrait Category Tiles (estilo Natura) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <ScrollReveal>
          <div className="flex items-end justify-between gap-4 mb-7">
            <div>
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#856817] font-semibold">
                Navegue por Categoria
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B0B0B] mt-1">
                Encontre a sua essência
              </h2>
            </div>
            <Link
              href="/catalogo"
              className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-[#856817] hover:text-[#0B0B0B]"
            >
              Ver catálogo <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {categoryTiles.map((tile) => (
              <Link
                key={tile.id}
                href={tile.href}
                className="group flex flex-col items-center text-center space-y-2.5"
              >
                <div className="w-full aspect-[4/4.6] rounded-2xl overflow-hidden bg-[#F8F5EC] border border-black/[0.06] group-hover:border-[#D4AF37] shadow-2xs group-hover:shadow-lg transition-all duration-300">
                  {tile.imageUrl && (
                    <img
                      src={tile.imageUrl}
                      alt={tile.name}
                      className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700"
                    />
                  )}
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#0B0B0B] group-hover:text-[#856817] transition-colors">
                    {tile.name}
                  </p>
                  <p className="text-[11px] text-[#6B5F4F]">{tile.sub}</p>
                </div>
              </Link>
            ))}
          </div>
        </ScrollReveal>
      </section>

      {/* 4. Interactive Category-Tabbed Flagship Shelf ("Os Mais Desejados") */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <ScrollReveal>
          <TabbedProductShelf
            eyebrow="Os Queridinhos da LS"
            title="Mais Desejados em Angola"
            tabs={categories.map((c) => ({ slug: c.slug, label: c.name }))}
            products={allProducts}
          />
        </ScrollReveal>
      </section>

      {/* 5. Split 50/50 Editorial Spotlight Banner (assinatura Natura em Marfim & Dourado) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <ScrollReveal>
          <div className="rounded-3xl overflow-hidden bg-[#F8F5EC] border border-[#6B5F4F]/15 grid grid-cols-1 lg:grid-cols-2 shadow-sm">
            <div className="relative min-h-[320px] sm:min-h-[420px] overflow-hidden bg-[#0B0B0B]">
              <img
                src="https://images.unsplash.com/photo-1595425970377-c9703cf48b6d?auto=format&fit=crop&w=1200&q=85"
                alt="Alta Perfumaria de Nicho LS Perfumes"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
              />
            </div>

            <div className="p-8 sm:p-12 lg:p-16 flex flex-col justify-center space-y-5">
              <span className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.28em] text-[#856817] font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                Curadoria Exclusiva
              </span>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#0B0B0B] leading-[1.08]">
                Alta Perfumaria de Nicho para momentos únicos.
              </h2>
              <p className="text-sm sm:text-base text-[#6B5F4F] leading-relaxed">
                Explore criações icónicas de Creed, Tom Ford, Chanel e Dior com fixação prolongada e atendimento consultivo personalizado em Luanda e todas as províncias.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  href="/catalogo?categoria=nicho-e-luxo"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#0B0B0B] text-[#D4AF37] text-sm font-semibold hover:bg-[#D4AF37] hover:text-[#0B0B0B] transition-colors"
                >
                  Conhecer Coleção
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* 6. Ofertas Especiais Carousel (faixa luminosa em Marfim #F8F5EC) */}
      {promos.length > 0 && (
        <section className="bg-[#F8F5EC] border-y border-[#6B5F4F]/12 py-14 sm:py-18 my-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <ScrollReveal>
              <ProductCarouselSection
                eyebrow="Oportunidades por Tempo Limitado"
                title="Ofertas Imperdíveis"
                ctaLabel="Ver todas as ofertas"
                ctaHref="/catalogo?promo=true"
                products={promos}
              />
            </ScrollReveal>
          </div>
        </section>
      )}

      {/* 7. 3-Column Curated Discovery Grid (mosaico editorial Natura) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <ScrollReveal>
          <div className="text-center max-w-xl mx-auto mb-10">
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#856817] font-semibold">
              Inspiração Olfativa
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B0B0B] mt-1">
              Escolhas para cada ocasião
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: "Noites Marcantes",
                sub: "Notas amadeiradas, âmbar e especiarias intensas",
                href: "/catalogo?categoria=masculino",
                img: "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=80",
              },
              {
                title: "Elegância Feminina",
                sub: "Bouquets florais sofisticados e baunilha envolvente",
                href: "/catalogo?categoria=feminino",
                img: "https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?auto=format&fit=crop&w=900&q=80",
              },
              {
                title: "Presentes de Luxo",
                sub: "Fragrâncias inesquecíveis prontas para surpreender",
                href: "/catalogo?promo=true",
                img: "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=80",
              },
            ].map((card) => (
              <Link
                key={card.title}
                href={card.href}
                className="group relative h-96 rounded-2xl overflow-hidden bg-[#0B0B0B] flex items-end p-7 shadow-sm hover:shadow-xl transition-all duration-300"
              >
                <img
                  src={card.img}
                  alt={card.title}
                  className="absolute inset-0 w-full h-full object-cover opacity-75 group-hover:scale-107 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0B]/90 via-[#0B0B0B]/30 to-transparent" />
                <div className="relative z-10 space-y-2 text-white">
                  <h3 className="font-display text-2xl sm:text-3xl font-semibold">
                    {card.title}
                  </h3>
                  <p className="text-xs text-white/80 leading-relaxed">
                    {card.sub}
                  </p>
                  <span className="inline-flex items-center gap-1.5 mt-2 px-4 py-2 rounded-full bg-white text-[#0B0B0B] text-xs font-semibold group-hover:bg-[#D4AF37] transition-colors">
                    Descobrir <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </ScrollReveal>
      </section>

      {/* 8. Interactive Gift Finder (Buscador de Presentes estilo Natura) */}
      <ScrollReveal>
        <GiftFinderSection products={allProducts} />
      </ScrollReveal>

      {/* 9. Lançamentos & Novidades Carousel */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <ScrollReveal>
          <ProductCarouselSection
            eyebrow="Acabaram de Chegar"
            title="Lançamentos & Novidades"
            ctaLabel="Ver novidades"
            ctaHref="/catalogo?ordenar=newest"
            products={newest}
          />
        </ScrollReveal>
      </section>

      {/* 9. Luxury Brands Marquee */}
      {marqueeBrands.length > 0 && (
        <section
          aria-label="Marcas disponíveis"
          className="bg-[#F8F5EC] border-y border-[#6B5F4F]/15 py-5 my-8 overflow-hidden"
        >
          <div className="animate-ls-marquee items-center gap-12 px-6">
            {marqueeBrands.map((brand, idx) => (
              <Link
                key={`${brand.id}-${idx}`}
                href={`/catalogo?marca=${brand.slug}`}
                className="inline-flex items-center gap-12 text-xs sm:text-sm uppercase tracking-[0.34em] text-[#0B0B0B]/70 hover:text-[#856817] font-medium transition-colors whitespace-nowrap"
              >
                <span>{brand.name}</span>
                <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]" />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 10. Clube VIP WhatsApp Banner (equivalente à faixa de clube/newsletter da Natura) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <ScrollReveal>
          <div className="rounded-3xl bg-[#0B0B0B] text-[#F8F5EC] p-8 sm:p-12 lg:p-14 flex flex-col lg:flex-row items-center justify-between gap-8 border border-[#D4AF37]/30 relative overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 w-80 h-80 rounded-full bg-[#D4AF37]/15 blur-[100px]"
            />
            <div className="relative z-10 max-w-xl space-y-2 text-center lg:text-left">
              <p className="text-[11px] uppercase tracking-[0.28em] text-[#D4AF37] font-semibold">
                Clube LS Perfumes · Angola
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white">
                Receba lançamentos e cupons secretos no WhatsApp
              </h2>
              <p className="text-sm text-[#F8F5EC]/75">
                Acesso antecipado a reposições exclusivas, recomendações personalizadas e condições especiais em Kz.
              </p>
            </div>
            <div className="relative z-10 shrink-0">
              <a
                href={vipWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full bg-[#D4AF37] text-[#0B0B0B] text-sm font-semibold hover:bg-[#E6C766] shadow-lg transition-all hover:scale-[1.02]"
              >
                <MessageCircle className="w-4 h-4" />
                Entrar na Lista VIP
              </a>
            </div>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
