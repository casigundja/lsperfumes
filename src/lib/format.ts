export function parseImages(raw: string | string[] | null | undefined): string[] {
  if (Array.isArray(raw)) return raw;
  if (!raw || typeof raw !== "string") return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return raw.startsWith("http") || raw.startsWith("/") ? [raw] : [];
  }
}

export function serializeImages(images: string[] | string | undefined): string {
  if (typeof images === "string") return images;
  return JSON.stringify(Array.isArray(images) ? images : []);
}

export function formatKz(value: number): string {
  const formatted = new Intl.NumberFormat("pt-AO", {
    maximumFractionDigits: 0,
  }).format(Math.round(value));
  return `${formatted} Kz`;
}

export function formatShortKz(value: number): string {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1).replace(".", ",")}M Kz`;
  }
  if (value >= 1_000) {
    return `${Math.round(value / 1_000)} mil Kz`;
  }
  return `${value} Kz`;
}

export function formatDateAO(date: Date | string): string {
  return new Intl.DateTimeFormat("pt-AO", {
    timeZone: "Africa/Luanda",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function buildWhatsAppOrderMessage(params: {
  productName: string;
  brandName?: string;
  volume?: string;
  quantity: number;
  unitPrice: number;
}): string {
  const total = params.unitPrice * params.quantity;
  const fullName = params.brandName
    ? `${params.brandName} ${params.productName}`
    : params.productName;
  const volumeLine = params.volume ? `\nVolume: ${params.volume}` : "";
  const totalLine =
    params.quantity > 1 ? `\nTotal estimado: ${formatKz(total)}` : "";

  return [
    "Olá, LS Perfumes! Tenho interesse em adquirir o seguinte produto:",
    "",
    `Perfume: ${fullName}${volumeLine}`,
    `Quantidade: ${params.quantity}`,
    `Preço: ${formatKz(params.unitPrice)}${totalLine}`,
    "",
    "Gostaria de confirmar a disponibilidade e as condições de entrega.",
  ].join("\n");
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildWhatsAppCartMessage(params: {
  items: Array<{
    productName: string;
    brandName?: string;
    volume: string;
    quantity: number;
    unitPrice: number;
  }>;
  subtotal: number;
  couponCode?: string | null;
  discountAmount?: number;
  total: number;
}): string {
  const lines = [
    "Olá, LS Perfumes! Gostaria de encomendar os seguintes perfumes:",
    "",
  ];

  params.items.forEach((item, idx) => {
    const label = item.brandName
      ? `${item.brandName} ${item.productName}`
      : item.productName;
    lines.push(
      `${idx + 1}. ${label} (${item.volume}) — ${item.quantity}x ${formatKz(item.unitPrice)} = ${formatKz(item.unitPrice * item.quantity)}`
    );
  });

  lines.push("");
  lines.push(`Subtotal: ${formatKz(params.subtotal)}`);
  if (params.couponCode && params.discountAmount && params.discountAmount > 0) {
    lines.push(
      `Cupom ${params.couponCode}: -${formatKz(params.discountAmount)}`
    );
  }
  lines.push(`Total estimado: ${formatKz(params.total)}`);
  lines.push("");
  lines.push("Gostaria de confirmar a disponibilidade e as condições de entrega.");

  return lines.join("\n");
}

export function buildWhatsAppReceiptMessage(params: {
  code: string;
  customerName: string;
  statusLabel: string;
  paymentLabel: string;
  items: Array<{
    productName: string;
    productVolume: string;
    quantity: number;
    lineTotal: number;
  }>;
  subtotal: number;
  couponCode?: string | null;
  discountAmount?: number;
  deliveryFee: number;
  total: number;
  paymentInfo?: string;
}): string {
  const lines = [
    `*LS PERFUMES — Resumo do Pedido ${params.code}*`,
    `Olá, ${params.customerName}! Obrigado pela sua preferência.`,
    "",
    `*Estado:* ${params.statusLabel}`,
    `*Pagamento:* ${params.paymentLabel}`,
    "",
    "*Itens:*",
  ];

  params.items.forEach((it) => {
    lines.push(
      `• ${it.quantity}x ${it.productName} (${it.productVolume}) — ${formatKz(it.lineTotal)}`
    );
  });

  lines.push("");
  lines.push(`Subtotal: ${formatKz(params.subtotal)}`);
  if (params.couponCode && params.discountAmount && params.discountAmount > 0) {
    lines.push(`Desconto (${params.couponCode}): -${formatKz(params.discountAmount)}`);
  }
  lines.push(
    `Entrega: ${params.deliveryFee === 0 ? "Grátis" : formatKz(params.deliveryFee)}`
  );
  lines.push(`*Total: ${formatKz(params.total)}*`);
  if (params.paymentInfo) {
    lines.push("");
    lines.push(params.paymentInfo);
  }
  lines.push("");
  lines.push("_LS Perfumes · Elegância em cada essência._");

  return lines.join("\n");
}

export const SALE_STATUS_LABELS: Record<string, string> = {
  PENDING: "Pendente de confirmação",
  CONFIRMED: "Confirmada",
  PREPARING: "Em preparação",
  SHIPPED: "Enviada",
  DELIVERED: "Entregue",
  CANCELLED: "Cancelada",
};

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  MULTICAIXA_EXPRESS: "MULTICAIXA Express",
  TRANSFERENCIA: "Transferência Bancária",
  PAGAMENTO_ENTREGA: "Pagamento na Entrega",
  OUTRO: "Outro",
};

export const STOCK_MOVEMENT_LABELS: Record<string, string> = {
  IN: "Entrada de estoque",
  OUT: "Saída manual",
  ADJUSTMENT: "Ajuste de inventário",
  SALE: "Venda registada",
  CANCEL_RETURN: "Estorno de venda cancelada",
};
