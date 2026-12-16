import React from "react";
import {
  ShieldCheck,
  Truck,
  RefreshCcw,
  CreditCard,
  MessageCircle,
  MapPin,
  Clock,
  HelpCircle,
} from "lucide-react";
import { getActiveDeliveryZones, getStoreSettings } from "@/lib/store-data";
import { buildWhatsAppUrl, formatKz } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Sobre a LS Perfumes",
  description:
    "Conheça a história da LS Perfumes em Angola, o nosso compromisso com a originalidade, condições de entrega, pagamento e política de trocas.",
};

const FAQS = [
  {
    q: "Os perfumes da LS Perfumes são originais?",
    a: "Sim. Trabalhamos exclusivamente com fragrâncias 100% originais, lacradas na embalagem de fábrica e selecionadas de distribuidores oficiais.",
  },
  {
    q: "Como funciona a compra pelo WhatsApp?",
    a: "Escolha o perfume no catálogo, selecione a quantidade desejada e clique em 'Comprar pelo WhatsApp'. O sistema abre uma mensagem pronta com os dados do pedido para a nossa equipa confirmar o estoque, o pagamento e a entrega.",
  },
  {
    q: "Quais são as formas de pagamento aceites em Angola?",
    a: "Aceitamos MULTICAIXA Express, Transferência Bancária em Kz (BAI, BFA, Atlântico) e Pagamento na Entrega em zonas selecionadas de Luanda.",
  },
  {
    q: "Fazem entregas fora de Luanda?",
    a: "Sim! Enviamos com total segurança para Benguela, Huambo, Lubango, Cabinda e outras províncias de Angola através de transportadoras parceiras.",
  },
];

export default async function AboutPage() {
  const [settings, zones] = await Promise.all([
    getStoreSettings(),
    getActiveDeliveryZones(),
  ]);

  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    "Olá, LS Perfumes! Gostaria de tirar uma dúvida sobre os produtos e entregas."
  );

  return (
    <div className="space-y-16 pb-20">
      {/* Dark Intro */}
      <section className="bg-[#0B0B0B] text-[#F8F5EC] py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-5">
            <p className="text-xs uppercase tracking-[0.28em] text-[#D4AF37]">
              Sobre a Marca · Angola
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold leading-tight">
              {settings.storeName} — {settings.tagline}
            </h1>
            <p className="text-base text-[#F8F5EC]/80 leading-relaxed">
              {settings.aboutStory}
            </p>
            <div className="pt-2 flex flex-wrap gap-4 text-xs text-[#F8F5EC]/75">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#D4AF37]" />
                {settings.address}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#D4AF37]" />
                {settings.workingHours}
              </span>
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden border border-[#D4AF37]/30 shadow-2xl">
            <img
              src="/images/ls-brand-board.jpg"
              alt="Identidade visual LS Perfumes"
              className="w-full h-auto object-cover"
            />
          </div>
        </div>
      </section>

      {/* Políticas & Compromissos */}
      <section
        id="politicas"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6"
      >
        <div className="bg-white rounded-2xl p-6 border border-[#6B5F4F]/15 space-y-3">
          <ShieldCheck className="w-7 h-7 text-[#D4AF37]" />
          <h2 className="font-display text-2xl font-semibold">
            Compromisso com a Qualidade
          </h2>
          <p className="text-sm text-[#6B5F4F] leading-relaxed">
            Cada frasco é cuidadosamente verificado antes do envio. Garantimos transparência total sobre concentração, volume, lote e autenticidade.
          </p>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-[#6B5F4F]/15 space-y-3">
          <CreditCard className="w-7 h-7 text-[#D4AF37]" />
          <h2 className="font-display text-2xl font-semibold">
            Pagamentos Facilitados
          </h2>
          <p className="text-sm text-[#6B5F4F] leading-relaxed">
            {settings.paymentMethodsInfo}
          </p>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-[#6B5F4F]/15 space-y-3">
          <RefreshCcw className="w-7 h-7 text-[#D4AF37]" />
          <h2 className="font-display text-2xl font-semibold">
            Trocas e Devoluções
          </h2>
          <p className="text-sm text-[#6B5F4F] leading-relaxed">
            {settings.returnPolicy}
          </p>
        </div>
      </section>

      {/* Entregas */}
      <section
        id="entregas"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6"
      >
        <div className="space-y-2">
          <p className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.25em] text-[#6B5F4F]">
            <Truck className="w-4 h-4 text-[#D4AF37]" />
            Política de Entrega
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B0B0B]">
            Entregas em Luanda e Outras Províncias
          </h2>
          <p className="text-sm text-[#6B5F4F] max-w-3xl leading-relaxed">
            {settings.deliveryPolicy}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {zones.map((zone) => (
            <div
              key={zone.id}
              className="bg-white rounded-xl p-5 border border-[#6B5F4F]/15 flex items-start justify-between gap-4"
            >
              <div className="space-y-1">
                <h3 className="font-medium text-[#0B0B0B]">{zone.name}</h3>
                <p className="text-xs text-[#6B5F4F]">
                  Prazo estimado:{" "}
                  <strong className="text-[#0B0B0B]">{zone.estimatedTime}</strong>
                </p>
                {zone.notes && (
                  <p className="text-xs text-[#6B5F4F]">{zone.notes}</p>
                )}
              </div>
              <span className="font-semibold text-[#0B0B0B] shrink-0">
                {zone.price === 0 ? "Grátis" : formatKz(zone.price)}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.25em] text-[#6B5F4F]">
            <HelpCircle className="w-4 h-4 text-[#D4AF37]" />
            Dúvidas Comuns
          </p>
          <h2 className="font-display text-3xl font-semibold text-[#0B0B0B] mt-1">
            Perguntas Frequentes
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {FAQS.map((faq) => (
            <div
              key={faq.q}
              className="bg-white rounded-xl p-6 border border-[#6B5F4F]/15 space-y-2"
            >
              <h3 className="font-display text-xl font-semibold text-[#0B0B0B]">
                {faq.q}
              </h3>
              <p className="text-sm text-[#6B5F4F] leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA WhatsApp */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#0B0B0B] text-[#F8F5EC] rounded-2xl p-8 sm:p-10 text-center space-y-4 border border-[#D4AF37]/30">
          <h2 className="font-display text-3xl font-semibold">
            Precisa de ajuda para escolher o perfume ideal?
          </h2>
          <p className="text-sm text-[#F8F5EC]/75 max-w-xl mx-auto">
            A nossa equipa em Luanda está disponível no WhatsApp para recomendar fragrâncias conforme a ocasião e o seu estilo.
          </p>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#D4AF37] text-[#0B0B0B] text-sm font-semibold hover:bg-[#E6C766] transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            Falar com a LS Perfumes no WhatsApp
          </a>
        </div>
      </section>
    </div>
  );
}
