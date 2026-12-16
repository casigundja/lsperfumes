import React from "react";
import Link from "next/link";
import { MapPin, Phone, Mail, Clock, ShieldCheck } from "lucide-react";
import { LSLogo } from "@/components/LSLogo";
import type { StoreSettings } from "@prisma/client";

export function StoreFooter({ settings }: { settings: StoreSettings }) {
  return (
    <footer className="bg-[#0B0B0B] text-[#F8F5EC] border-t border-[#D4AF37]/20 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <LSLogo variant="horizontal" theme="dark" />
            <p className="text-sm text-[#F8F5EC]/70 leading-relaxed">
              {settings.tagline} Perfumaria selecionada com garantia de autenticidade e entrega em Luanda e todas as províncias de Angola.
            </p>
            <div className="flex items-center gap-3 pt-1">
              {settings.instagramUrl && (
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="p-2 rounded-lg border border-[#D4AF37]/25 text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#0B0B0B] transition-colors"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                </a>
              )}
              {settings.facebookUrl && (
                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="p-2 rounded-lg border border-[#D4AF37]/25 text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#0B0B0B] transition-colors"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                  </svg>
                </a>
              )}
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="font-display text-lg text-[#D4AF37] tracking-wider uppercase mb-4">
              Explorar
            </h3>
            <ul className="space-y-2.5 text-sm text-[#F8F5EC]/75">
              <li>
                <Link href="/catalogo" className="hover:text-[#D4AF37] transition-colors">
                  Todos os Perfumes
                </Link>
              </li>
              <li>
                <Link href="/catalogo?categoria=masculino" className="hover:text-[#D4AF37] transition-colors">
                  Perfumes Masculinos
                </Link>
              </li>
              <li>
                <Link href="/catalogo?categoria=feminino" className="hover:text-[#D4AF37] transition-colors">
                  Perfumes Femininos
                </Link>
              </li>
              <li>
                <Link href="/catalogo?promo=true" className="hover:text-[#D4AF37] transition-colors">
                  Ofertas & Promoções
                </Link>
              </li>
              <li>
                <Link href="/sobre" className="hover:text-[#D4AF37] transition-colors">
                  Sobre a LS Perfumes
                </Link>
              </li>
            </ul>
          </div>

          {/* Contactos */}
          <div>
            <h3 className="font-display text-lg text-[#D4AF37] tracking-wider uppercase mb-4">
              Contactos
            </h3>
            <ul className="space-y-3 text-sm text-[#F8F5EC]/75">
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                <span>{settings.phoneDisplay}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                <span>{settings.email}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                <span>{settings.address}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                <span>{settings.workingHours}</span>
              </li>
            </ul>
          </div>

          {/* Pagamentos & Confiança */}
          <div>
            <h3 className="font-display text-lg text-[#D4AF37] tracking-wider uppercase mb-4">
              Pagamentos em Angola
            </h3>
            <p className="text-sm text-[#F8F5EC]/70 leading-relaxed mb-4">
              {settings.paymentMethodsInfo}
            </p>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="px-2.5 py-1 rounded border border-[#D4AF37]/30 text-[#D4AF37]">
                MULTICAIXA Express
              </span>
              <span className="px-2.5 py-1 rounded border border-[#D4AF37]/30 text-[#D4AF37]">
                Transferência Kz
              </span>
              <span className="px-2.5 py-1 rounded border border-[#D4AF37]/30 text-[#D4AF37]">
                Na Entrega
              </span>
            </div>
          </div>
        </div>

        <div className="gold-hairline h-px my-10 opacity-40" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#F8F5EC]/55">
          <p>
            © {new Date().getFullYear()} {settings.storeName} · Angola. Todos os direitos reservados.
          </p>
          <div className="flex items-center gap-5">
            <Link href="/sobre#politicas" className="hover:text-[#D4AF37] transition-colors">
              Política de Entregas e Trocas
            </Link>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 hover:text-[#D4AF37] transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Área Administrativa
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
