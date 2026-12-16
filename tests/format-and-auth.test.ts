import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  formatKz,
  formatShortKz,
  slugify,
  buildWhatsAppOrderMessage,
  buildWhatsAppCartMessage,
  buildWhatsAppReceiptMessage,
  buildWhatsAppUrl,
} from "../src/lib/format";
import { signAdminToken, verifyAdminToken } from "../src/lib/auth";

describe("Formatação Angola (Kz) e utilitários", () => {
  it("formata valores em Kwanza corretamente", () => {
    assert.match(formatKz(85000), /85[\s.,]000 Kz/);
    assert.equal(formatShortKz(1800000), "1,8M Kz");
    assert.equal(formatShortKz(85000), "85 mil Kz");
  });

  it("gera slugs limpos sem acentos nem espaços", () => {
    assert.equal(slugify("Nicho & Luxo — Édition Privée"), "nicho-luxo-edition-privee");
  });

  it("monta mensagem individual do WhatsApp com perfume, quantidade e preço", () => {
    const msg = buildWhatsAppOrderMessage({
      productName: "Sauvage",
      brandName: "Dior",
      volume: "100 ml",
      quantity: 2,
      unitPrice: 85000,
    });
    assert.match(msg, /Dior Sauvage/);
    assert.match(msg, /Volume: 100 ml/);
    assert.match(msg, /Quantidade: 2/);
    assert.match(msg, /Total estimado:/);
  });

  it("monta mensagem multi-perfume do carrinho com cupom", () => {
    const msg = buildWhatsAppCartMessage({
      items: [
        { productName: "Sauvage", brandName: "Dior", volume: "100 ml", quantity: 1, unitPrice: 85000 },
        { productName: "Aventus", brandName: "Creed", volume: "100 ml", quantity: 1, unitPrice: 265000 },
      ],
      subtotal: 350000,
      couponCode: "BEMVINDO10",
      discountAmount: 35000,
      total: 315000,
    });
    assert.match(msg, /1\. Dior Sauvage/);
    assert.match(msg, /2\. Creed Aventus/);
    assert.match(msg, /Cupom BEMVINDO10/);
  });

  it("monta recibo formatado e URL limpa do WhatsApp", () => {
    const receipt = buildWhatsAppReceiptMessage({
      code: "LS-2026-0099",
      customerName: "Ana Paula",
      statusLabel: "Confirmada",
      paymentLabel: "MULTICAIXA Express",
      items: [{ productName: "Dior Sauvage", productVolume: "100 ml", quantity: 1, lineTotal: 85000 }],
      subtotal: 85000,
      deliveryFee: 2500,
      total: 87500,
    });
    assert.match(receipt, /LS-2026-0099/);
    assert.match(receipt, /Ana Paula/);

    const url = buildWhatsAppUrl("+244 923 456 789", "Olá!");
    assert.equal(url, "https://wa.me/244923456789?text=Ol%C3%A1!");
  });
});

describe("Autenticação JWT do Painel Admin", () => {
  it("assina e valida token de sessão admin", async () => {
    const token = await signAdminToken({
      id: "usr_test",
      email: "admin@lsperfumes.ao",
      name: "Admin Teste",
      role: "ADMIN",
    });
    const decoded = await verifyAdminToken(token);
    assert.ok(decoded);
    assert.equal(decoded.id, "usr_test");
    assert.equal(decoded.role, "ADMIN");
  });

  it("rejeita token adulterado ou inválido", async () => {
    const decoded = await verifyAdminToken("eyJhbGciOiJIUzI1NiJ9.invalido.assinatura");
    assert.equal(decoded, null);
  });
});
