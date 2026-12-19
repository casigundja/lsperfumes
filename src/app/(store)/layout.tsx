import React from "react";
import { getStoreSettings } from "@/lib/store-data";
import { StoreHeader } from "@/components/store/StoreHeader";
import { StoreFooter } from "@/components/store/StoreFooter";
import { FloatingWhatsApp } from "@/components/store/FloatingWhatsApp";
import { CartProvider } from "@/components/store/CartContext";
import { CartDrawer } from "@/components/store/CartDrawer";
import { ScrollProgressBar } from "@/components/store/ScrollProgressBar";
import { QuickViewModal } from "@/components/store/QuickViewModal";
import { FavoritesDrawer } from "@/components/store/FavoritesDrawer";

export const dynamic = "force-dynamic";

export default async function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getStoreSettings();

  return (
    <CartProvider>
      <div className="min-h-screen flex flex-col bg-white text-[#0B0B0B]">
        <StoreHeader whatsappNumber={settings.whatsappNumber} />
        <ScrollProgressBar />
        <main className="flex-1">{children}</main>
        <StoreFooter settings={settings} />
        <FloatingWhatsApp whatsappNumber={settings.whatsappNumber} />
        <CartDrawer whatsappNumber={settings.whatsappNumber} />
        <QuickViewModal />
        <FavoritesDrawer />
      </div>
    </CartProvider>
  );
}
