"use client";

import React from "react";
import { MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/format";

export function FloatingWhatsApp({ whatsappNumber }: { whatsappNumber: string }) {
  const url = buildWhatsAppUrl(
    whatsappNumber,
    "Olá, LS Perfumes! Estou na loja online e gostaria de falar com o atendimento."
  );

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Atendimento via WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 px-4 py-3 rounded-full bg-[#0B0B0B] text-[#D4AF37] border border-[#D4AF37]/60 shadow-xl shadow-black/30 hover:bg-[#D4AF37] hover:text-[#0B0B0B] transition-all duration-200 group"
    >
      <MessageCircle className="w-5 h-5" />
      <span className="hidden sm:inline text-sm font-medium tracking-wide">
        Atendimento WhatsApp
      </span>
    </a>
  );
}
