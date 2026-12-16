import { PrismaClient, AdminRole, PaymentMethod, SaleStatus, StockMovementType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Iniciando seed da LS Perfumes...");

  // 1. Admin user
  const passwordHash = await bcrypt.hash("Admin@LS2026", 12);
  const admin = await prisma.adminUser.upsert({
    where: { email: "admin@lsperfumes.ao" },
    update: {},
    create: {
      name: "Administrador LS",
      email: "admin@lsperfumes.ao",
      passwordHash,
      role: AdminRole.ADMIN,
      isActive: true,
    },
  });

  // 2. Store Settings
  await prisma.storeSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      storeName: "LS Perfumes",
      tagline: "Elegância em cada essência.",
      whatsappNumber: "244923456789",
      phoneDisplay: "+244 923 456 789",
      email: "contacto@lsperfumes.ao",
      address: "Via S8, Talatona, Luanda — Angola",
      city: "Luanda",
      instagramUrl: "https://www.instagram.com/lsperfumes.angola/",
      facebookUrl: "https://facebook.com/lsperfumes.ao",
      workingHours: "Segunda a Sábado: 08h30 – 19h00",
      aboutStory:
        "A LS Perfumes nasceu em Luanda com o propósito de aproximar a alta perfumaria internacional do público angolano. Selecionamos cada fragrância com rigor, garantindo 100% de autenticidade, atendimento consultivo pelo WhatsApp e uma experiência sofisticada do primeiro contacto até à entrega.",
      deliveryPolicy:
        "Realizamos entregas ao domicílio em Luanda no próprio dia (para pedidos confirmados até às 15h00) ou até 24h úteis. Para Benguela, Huambo, Lubango, Cabinda e demais províncias, enviamos via transportadora segura com código de acompanhamento.",
      returnPolicy:
        "Aceitamos trocas ou devoluções no prazo de 7 dias corridos após a receção, desde que o perfume esteja lacrado, na embalagem original intacta e acompanhado do comprovativo de compra.",
      paymentMethodsInfo:
        "Pagamentos facilitados com confirmação imediata pelo WhatsApp: MULTICAIXA Express, Transferência Bancária (BAI, BFA, Banco Atlântico) e Pagamento na Entrega em Luanda.",
    },
  });

  // 3. Categories
  const categoriesData = [
    {
      name: "Masculino",
      slug: "masculino",
      description: "Fragrâncias marcantes, amadeiradas e especiadas para presença inesquecível.",
      imageUrl: "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=80",
      sortOrder: 1,
    },
    {
      name: "Feminino",
      slug: "feminino",
      description: "Notas florais, orientais e envolventes que celebram a elegância feminina.",
      imageUrl: "https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?auto=format&fit=crop&w=900&q=80",
      sortOrder: 2,
    },
    {
      name: "Unissexo",
      slug: "unissexo",
      description: "Composições contemporâneas e versáteis sem fronteiras de género.",
      imageUrl: "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=80",
      sortOrder: 3,
    },
    {
      name: "Nicho & Luxo",
      slug: "nicho-e-luxo",
      description: "Criações exclusivas de alta concentração para apreciadores exigentes.",
      imageUrl: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=900&q=80",
      sortOrder: 4,
    },
  ];

  const categories: Record<string, string> = {};
  for (const cat of categoriesData) {
    const record = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
    categories[cat.slug] = record.id;
  }

  // 4. Brands
  const brandsData = [
    { name: "Dior", slug: "dior", description: "Alta costura e perfumaria francesa icónica." },
    { name: "Chanel", slug: "chanel", description: "Elegância atemporal parisiense." },
    { name: "Paco Rabanne", slug: "paco-rabanne", description: "Ousadia, intensidade e sofisticação moderna." },
    { name: "Yves Saint Laurent", slug: "yves-saint-laurent", description: "Luxo magnético e contemporâneo." },
    { name: "Tom Ford", slug: "tom-ford", description: "Perfumaria de nicho opulenta e sensual." },
    { name: "Carolina Herrera", slug: "carolina-herrera", description: "Glamour cosmopolita e personalidade marcante." },
    { name: "Creed", slug: "creed", description: "Casa real de perfumaria artesanal desde 1760." },
    { name: "Jean Paul Gaultier", slug: "jean-paul-gaultier", description: "Irreverência e assinatura olfativa intensa." },
  ];

  const brands: Record<string, string> = {};
  for (const b of brandsData) {
    const record = await prisma.brand.upsert({
      where: { slug: b.slug },
      update: {},
      create: b,
    });
    brands[b.slug] = record.id;
  }

  // 5. Products
  const productsData = [
    {
      name: "Sauvage Eau de Parfum",
      slug: "dior-sauvage-edp",
      sku: "LS-DIOR-001",
      brandSlug: "dior",
      categorySlug: "masculino",
      volume: "100 ml",
      concentration: "Eau de Parfum",
      price: 95000,
      promoPrice: 85000,
      stock: 14,
      minStock: 4,
      featured: true,
      isBestseller: true,
      isNew: false,
      description:
        "Uma composição poderosa e nobre inspirada no crepúsculo do deserto. Combina frescor intenso com nuances quentes e sensuais de baunilha e ambroxan.",
      olfactoryNotes: "Topo: Bergamota da Calábria | Coração: Pimenta de Sichuan, Lavanda, Anis Estrelado | Fundo: Ambroxan, Baunilha",
      images: [
        "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=900&q=80",
      ],
    },
    {
      name: "Bleu de Chanel Eau de Parfum",
      slug: "bleu-de-chanel-edp",
      sku: "LS-CHAN-002",
      brandSlug: "chanel",
      categorySlug: "masculino",
      volume: "100 ml",
      concentration: "Eau de Parfum",
      price: 118000,
      promoPrice: null,
      stock: 9,
      minStock: 3,
      featured: true,
      isBestseller: true,
      isNew: false,
      description:
        "Um aromático-amadeirado de rasto cativante. Um hino à liberdade masculina com notas ambaradas e sândalo da Nova Caledónia.",
      olfactoryNotes: "Topo: Toranja, Limão, Hortelã | Coração: Gengibre, Noz-moscada, Jasmim | Fundo: Incenso, Sândalo, Cedro, Âmbar",
      images: [
        "https://images.unsplash.com/photo-1547887538-e3a2f32cb1cc?auto=format&fit=crop&w=900&q=80",
      ],
    },
    {
      name: "Coco Mademoiselle",
      slug: "chanel-coco-mademoiselle",
      sku: "LS-CHAN-003",
      brandSlug: "chanel",
      categorySlug: "feminino",
      volume: "100 ml",
      concentration: "Eau de Parfum",
      price: 122000,
      promoPrice: 109000,
      stock: 7,
      minStock: 3,
      featured: true,
      isBestseller: true,
      isNew: false,
      description:
        "A essência de uma mulher livre e audaciosa. Um oriental feminino de personalidade forte e frescor surpreendente.",
      olfactoryNotes: "Topo: Laranja, Bergamota | Coração: Rosa Turca, Jasmim | Fundo: Patchouli, Vetiver, Baunilha, Almíscar Branco",
      images: [
        "https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?auto=format&fit=crop&w=900&q=80",
      ],
    },
    {
      name: "1 Million Parfum",
      slug: "paco-rabanne-1-million-parfum",
      sku: "LS-PACO-004",
      brandSlug: "paco-rabanne",
      categorySlug: "masculino",
      volume: "100 ml",
      concentration: "Parfum",
      price: 82000,
      promoPrice: 74000,
      stock: 11,
      minStock: 4,
      featured: false,
      isBestseller: true,
      isNew: false,
      description:
        "Intensamente solar e ousado. Couro quente envolvido por notas salgadas e tuberosa vibrante para noites memoráveis em Luanda.",
      olfactoryNotes: "Topo: Acorde Salgado, Tuberosa | Coração: Monoi, Pinho | Fundo: Couro, Âmbar Cinzento, Cashmeran",
      images: [
        "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=900&q=80",
      ],
    },
    {
      name: "Libre Intense",
      slug: "ysl-libre-intense",
      sku: "LS-YSL-005",
      brandSlug: "yves-saint-laurent",
      categorySlug: "feminino",
      volume: "90 ml",
      concentration: "Eau de Parfum Intense",
      price: 105000,
      promoPrice: null,
      stock: 6,
      minStock: 3,
      featured: true,
      isBestseller: false,
      isNew: true,
      description:
        "A assinatura floral lavanda de Libre elevada à máxima sensualidade com orquídea ardente e baunilha de Madagáscar.",
      olfactoryNotes: "Topo: Tangerina, Bergamota, Lavanda | Coração: Flor de Laranjeira, Jasmim Sambac, Orquídea | Fundo: Baunilha, Fava Tonka, Âmbar",
      images: [
        "https://images.unsplash.com/photo-1563170351-be82bc888aa4?auto=format&fit=crop&w=900&q=80",
      ],
    },
    {
      name: "Oud Wood",
      slug: "tom-ford-oud-wood",
      sku: "LS-TF-006",
      brandSlug: "tom-ford",
      categorySlug: "nicho-e-luxo",
      volume: "50 ml",
      concentration: "Eau de Parfum",
      price: 195000,
      promoPrice: null,
      stock: 3,
      minStock: 4,
      featured: true,
      isBestseller: false,
      isNew: true,
      description:
        "Uma das joias mais raras da perfumaria de nicho. Madeira de oud exótica fundida com pau-rosa, cardamomo e sândalo cremoso.",
      olfactoryNotes: "Topo: Pau-rosa, Cardamomo, Pimenta Chinesa | Coração: Madeira de Oud, Sândalo, Vetiver | Fundo: Fava Tonka, Baunilha, Âmbar",
      images: [
        "https://images.unsplash.com/photo-1595425970377-c9703cf48b6d?auto=format&fit=crop&w=900&q=80",
      ],
    },
    {
      name: "Good Girl Eau de Parfum",
      slug: "carolina-herrera-good-girl",
      sku: "LS-CH-007",
      brandSlug: "carolina-herrera",
      categorySlug: "feminino",
      volume: "80 ml",
      concentration: "Eau de Parfum",
      price: 94000,
      promoPrice: 86000,
      stock: 10,
      minStock: 4,
      featured: false,
      isBestseller: true,
      isNew: false,
      description:
        "Dualidade irresistível entre a luminosidade da tuberosa e a profundidade sedutora da fava tonka torrada e cacau.",
      olfactoryNotes: "Topo: Amêndoa, Café | Coração: Jasmim Sambac, Tuberosa | Fundo: Fava Tonka, Cacau, Baunilha, Sândalo",
      images: [
        "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=80",
      ],
    },
    {
      name: "Aventus",
      slug: "creed-aventus",
      sku: "LS-CRD-008",
      brandSlug: "creed",
      categorySlug: "nicho-e-luxo",
      volume: "100 ml",
      concentration: "Eau de Parfum",
      price: 285000,
      promoPrice: 265000,
      stock: 2,
      minStock: 3,
      featured: true,
      isBestseller: true,
      isNew: false,
      description:
        "Sinónimo absoluto de prestígio e liderança. Combinação magistral de ananás fumado, bétula e almíscar nobre.",
      olfactoryNotes: "Topo: Ananás, Bergamota, Groselha Preta, Maçã | Coração: Bétula, Patchouli, Rosa | Fundo: Almíscar, Musgo de Carvalho, Âmbar Cinzento",
      images: [
        "https://images.unsplash.com/photo-1547887538-e3a2f32cb1cc?auto=format&fit=crop&w=900&q=80",
      ],
    },
    {
      name: "Le Male Elixir",
      slug: "jpg-le-male-elixir",
      sku: "LS-JPG-009",
      brandSlug: "jean-paul-gaultier",
      categorySlug: "masculino",
      volume: "125 ml",
      concentration: "Parfum",
      price: 98000,
      promoPrice: null,
      stock: 8,
      minStock: 3,
      featured: false,
      isBestseller: false,
      isNew: true,
      description:
        "Um elixir ambarado aromático de projeção intensa, unindo lavanda fresca, mel dourado e tabaco envolvente.",
      olfactoryNotes: "Topo: Lavanda, Hortelã | Coração: Baunilha, Benjoim | Fundo: Mel, Fava Tonka, Tabaco",
      images: [
        "https://images.unsplash.com/photo-1587017539504-67cfbddac569?auto=format&fit=crop&w=900&q=80",
      ],
    },
    {
      name: "Black Orchid",
      slug: "tom-ford-black-orchid",
      sku: "LS-TF-010",
      brandSlug: "tom-ford",
      categorySlug: "unissexo",
      volume: "100 ml",
      concentration: "Eau de Parfum",
      price: 168000,
      promoPrice: null,
      stock: 4,
      minStock: 3,
      featured: false,
      isBestseller: false,
      isNew: true,
      description:
        "Luxuoso e misterioso, com trufa negra, orquídea escura e chocolate amargo para quem procura exclusividade absoluta.",
      olfactoryNotes: "Topo: Trufa Negra, Ylang-Ylang, Bergamota | Coração: Orquídea Negra, Especiarias | Fundo: Patchouli, Chocolate Amargo, Incenso, Baunilha",
      images: [
        "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=80",
      ],
    },
    {
      name: "J'adore Eau de Parfum",
      slug: "dior-jadore-edp",
      sku: "LS-DIOR-011",
      brandSlug: "dior",
      categorySlug: "feminino",
      volume: "100 ml",
      concentration: "Eau de Parfum",
      price: 112000,
      promoPrice: 99000,
      stock: 5,
      minStock: 3,
      featured: false,
      isBestseller: false,
      isNew: false,
      description:
        "Um bouquet floral dourado finamente esculpido em torno do ylang-ylang, rosa damascena e jasmim grandiflorum.",
      olfactoryNotes: "Topo: Pera, Melão, Bergamota | Coração: Jasmim, Lírio-do-vale, Rosa Damascena | Fundo: Almíscar, Baunilha, Cedro",
      images: [
        "https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?auto=format&fit=crop&w=900&q=80",
      ],
    },
    {
      name: "Ombré Leather",
      slug: "tom-ford-ombre-leather",
      sku: "LS-TF-012",
      brandSlug: "tom-ford",
      categorySlug: "unissexo",
      volume: "100 ml",
      concentration: "Eau de Parfum",
      price: 175000,
      promoPrice: null,
      stock: 0,
      minStock: 3,
      featured: false,
      isBestseller: false,
      isNew: false,
      description:
        "Couro negro texturizado suavizado por jasmim sambac e âmbar branco. Sofisticação pura para todas as ocasiões.",
      olfactoryNotes: "Topo: Cardamomo | Coração: Couro, Jasmim Sambac | Fundo: Âmbar, Musgo, Patchouli",
      images: [
        "https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=900&q=80",
      ],
    },
  ];

  const createdProducts: Record<string, { id: string; name: string; sku: string; volume: string; price: number }> = {};

  for (const p of productsData) {
    const product = await prisma.product.upsert({
      where: { slug: p.slug },
      update: {},
      create: {
        name: p.name,
        slug: p.slug,
        sku: p.sku,
        description: p.description,
        olfactoryNotes: p.olfactoryNotes,
        volume: p.volume,
        concentration: p.concentration,
        price: p.price,
        promoPrice: p.promoPrice,
        stock: p.stock,
        minStock: p.minStock,
        images: p.images,
        featured: p.featured,
        isNew: p.isNew,
        isBestseller: p.isBestseller,
        isActive: true,
        categoryId: categories[p.categorySlug],
        brandId: brands[p.brandSlug],
      },
    });
    createdProducts[p.slug] = {
      id: product.id,
      name: product.name,
      sku: product.sku,
      volume: product.volume,
      price: product.promoPrice ?? product.price,
    };
  }

  // 6. Banners
  const existingBanners = await prisma.banner.count();
  if (existingBanners === 0) {
    await prisma.banner.createMany({
      data: [
        {
          title: "Elegância em cada essência.",
          subtitle:
            "Descubra a curadoria exclusiva de perfumes originais em Angola. Atendimento personalizado e encomenda imediata pelo WhatsApp.",
          badge: "Coleção Exclusiva · Angola",
          imageUrl:
            "https://images.unsplash.com/photo-1595425970377-c9703cf48b6d?auto=format&fit=crop&w=1600&q=85",
          ctaText: "Explorar Catálogo",
          ctaLink: "/catalogo",
          sortOrder: 1,
          isActive: true,
        },
        {
          title: "Ofertas Especiais de Alta Perfumaria",
          subtitle:
            "Fragrâncias icónicas de Dior, Chanel e Creed com condições exclusivas e entrega rápida em Luanda e províncias.",
          badge: "Promoções Limitadas",
          imageUrl:
            "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=1400&q=80",
          ctaText: "Ver Promoções",
          ctaLink: "/catalogo?promo=true",
          sortOrder: 2,
          isActive: true,
        },
      ],
    });
  }

  // 7. Delivery Zones (Angola)
  const existingZones = await prisma.deliveryZone.count();
  if (existingZones === 0) {
    await prisma.deliveryZone.createMany({
      data: [
        {
          name: "Luanda — Centro, Maianga, Ingombota, Talatona & Morro Bento",
          price: 2500,
          estimatedTime: "Mesmo dia (até 4h) ou próximo dia útil",
          isPickup: false,
          notes: "Entrega gratuita em compras acima de 150.000 Kz.",
          sortOrder: 1,
          isActive: true,
        },
        {
          name: "Luanda — Kilamba, Viana, Cacuaco & Benfica",
          price: 4000,
          estimatedTime: "24h úteis",
          isPickup: false,
          notes: "Agendamento confirmado pelo WhatsApp.",
          sortOrder: 2,
          isActive: true,
        },
        {
          name: "Levantamento Presencial — Talatona, Luanda",
          price: 0,
          estimatedTime: "Pronto em 2h após confirmação",
          isPickup: true,
          notes: "Sem custo de entrega. Morada enviada após confirmação.",
          sortOrder: 3,
          isActive: true,
        },
        {
          name: "Outras Províncias (Benguela, Huambo, Lubango, Cabinda, Huíla)",
          price: 6500,
          estimatedTime: "2 a 4 dias úteis",
          isPickup: false,
          notes: "Envio seguro via transportadora com comprovativo de despacho.",
          sortOrder: 4,
          isActive: true,
        },
      ],
    });
  }

  // 8. Sample Sales & Stock Movements
  const existingSales = await prisma.sale.count();
  if (existingSales === 0) {
    const sauvage = createdProducts["dior-sauvage-edp"];
    const coco = createdProducts["chanel-coco-mademoiselle"];
    const aventus = createdProducts["creed-aventus"];

    await prisma.sale.create({
      data: {
        code: "LS-2026-0001",
        customerName: "Mateus Domingos",
        customerPhone: "+244 923 111 222",
        customerLocation: "Talatona, Luanda",
        deliveryZone: "Luanda — Centro, Maianga, Ingombota, Talatona & Morro Bento",
        deliveryFee: 2500,
        paymentMethod: PaymentMethod.MULTICAIXA_EXPRESS,
        status: SaleStatus.DELIVERED,
        subtotal: sauvage.price,
        total: sauvage.price + 2500,
        notes: "Cliente pediu embrulho de oferta.",
        source: "WHATSAPP",
        adminUserId: admin.id,
        items: {
          create: [
            {
              productId: sauvage.id,
              productName: sauvage.name,
              productSku: sauvage.sku,
              productVolume: sauvage.volume,
              unitPrice: sauvage.price,
              quantity: 1,
              lineTotal: sauvage.price,
            },
          ],
        },
      },
    });

    await prisma.sale.create({
      data: {
        code: "LS-2026-0002",
        customerName: "Helena Fernandes",
        customerPhone: "+244 934 555 888",
        customerLocation: "Maianga, Luanda",
        deliveryZone: "Luanda — Centro, Maianga, Ingombota, Talatona & Morro Bento",
        deliveryFee: 0,
        paymentMethod: PaymentMethod.TRANSFERENCIA,
        status: SaleStatus.CONFIRMED,
        subtotal: coco.price + aventus.price,
        total: coco.price + aventus.price,
        notes: "Entrega gratuita acima de 150.000 Kz.",
        source: "WHATSAPP",
        adminUserId: admin.id,
        items: {
          create: [
            {
              productId: coco.id,
              productName: coco.name,
              productSku: coco.sku,
              productVolume: coco.volume,
              unitPrice: coco.price,
              quantity: 1,
              lineTotal: coco.price,
            },
            {
              productId: aventus.id,
              productName: aventus.name,
              productSku: aventus.sku,
              productVolume: aventus.volume,
              unitPrice: aventus.price,
              quantity: 1,
              lineTotal: aventus.price,
            },
          ],
        },
      },
    });

    await prisma.stockMovement.createMany({
      data: [
        {
          productId: sauvage.id,
          type: StockMovementType.IN,
          quantity: 15,
          previousStock: 0,
          newStock: 15,
          reason: "Lote inicial de inauguração",
          adminUserId: admin.id,
        },
        {
          productId: sauvage.id,
          type: StockMovementType.SALE,
          quantity: -1,
          previousStock: 15,
          newStock: 14,
          reason: "Venda LS-2026-0001",
          adminUserId: admin.id,
        },
      ],
    });

    await prisma.auditLog.create({
      data: {
        adminUserId: admin.id,
        adminName: admin.name,
        action: "SYSTEM_SEED",
        entity: "StoreSettings",
        details: "Inicialização da loja LS Perfumes com catálogo base e configurações de Angola.",
      },
    });
  }

  console.log("Seed da LS Perfumes concluído com sucesso!");
}

main()
  .catch((e) => {
    console.error("Erro no seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
