// Fee tables for Brazilian marketplaces — verified 28/11/2026.
//
// Every number here comes from the platform's own seller page on the date
// above; the `sourceUrl` of each platform is the page that was read. Where a
// platform does not publish a machine-readable number the model says so
// (`fixedBands` with "unknown", or a caveat) instead of inventing a value.
// Values are hardcoded on purpose (no external calls); update here — and the
// "Taxas verificadas em ..." date on /marketplace — when platforms change.

export type PlatformId = "shopee" | "mercadolivre" | "amazon" | "magalu";

export interface FeeRule {
  /** Commission as a fraction of the sale price (0.14 = 14%) */
  commission: number;
  /** Fixed fee charged per item sold, in BRL */
  fixed: number;
  /**
   * Amazon-style tiered commission: `rate` on the first `upTo` BRL of the sale
   * price, `excessRate` on everything above it.
   */
  tier?: { upTo: number; rate: number; excessRate: number };
  /** Amazon publishes a minimum commission per category (R$1,00 or R$2,00) */
  minCommission?: number;
  /** Fixed fee that depends on the item price (Mercado Livre) */
  fixedBands?: FixedBand[];
}

/** Fixed fee by item-price band. `"halfPrice"` = 50% of the unit price. */
export interface FixedBand {
  /** Inclusive upper bound in BRL; null = no limit */
  upTo: number | null;
  /** BRL amount, "halfPrice" (50% of the item), or "unknown" (not published) */
  fixed: number | "halfPrice" | "unknown";
  note?: string;
}

/** Price-based fee band (Shopee charges by item price, not by category). */
export interface PriceBand {
  /** Inclusive upper bound in BRL; null = no limit */
  upTo: number | null;
  commission: number;
  fixed: number | "halfPrice";
  note?: string;
}

export interface Platform {
  id: PlatformId;
  name: string;
  shortName: string;
  categories: Record<string, FeeRule>;
  /** When set, the fee depends on the item price and overrides `categories` */
  priceBands?: PriceBand[];
  /** Optional alternative listing type (Mercado Livre Clássico vs Premium) */
  premium?: {
    label: string;
    note: string;
    /** Monthly cost in BRL, or null when the option is not a paid plan */
    monthlyCost: number | null;
    categories: Record<string, FeeRule>;
  };
  /** Date the numbers below were read from the official page */
  verifiedAt: string;
  /** Official page used as source */
  sourceUrl: string;
  /** Human label for the source link */
  sourceLabel: string;
  /** What the source does and does not state — shown next to the result */
  caveats: string[];
}

export const DEFAULT_CATEGORY = "Outras categorias";

/** Date printed on the calculator disclaimer. Keep in sync with `verifiedAt`. */
export const FEES_VERIFIED_AT = "28/11/2026";

export const SOURCES = {
  shopee:
    "https://seller.shopee.com.br/edu/article/18483/como-funciona-a-politica-de-comissao-para-vendedores-shopee",
  mercadolivre:
    "https://vendedores.mercadolivre.com.br/nota/como-funcionam-as-taxas-do-mercado-livre",
  amazon: "https://venda.amazon.com.br/precos",
  magalu:
    "https://universo.magalu.com/blog/artigo/atualizacao-tarifa-item-magalu-marketplace",
} as const;

/**
 * Shopee — official table "Comissão para vendedores" (article 18483, updated
 * 01/10/2026). The commission is a function of the ITEM PRICE, not of the
 * category. Below R$8 the per-item addition is half the item price.
 */
const SHOPEE_BANDS: PriceBand[] = [
  { upTo: 7.99, commission: 0.2, fixed: "halfPrice", note: "Abaixo de R$8 o adicional por item é metade do preço do produto." },
  { upTo: 79.99, commission: 0.2, fixed: 4.5 },
  { upTo: 99.99, commission: 0.14, fixed: 16 },
  { upTo: 199.99, commission: 0.14, fixed: 20 },
  { upTo: 499.99, commission: 0.14, fixed: 26 },
  { upTo: null, commission: 0.14, fixed: 26 },
];

/**
 * Mercado Livre — official page states Clássico 10%–14% and Premium 15%–19%
 * per category and does not publish the per-category table, so the model uses
 * the ceiling of each range (the conservative, never-optimistic number).
 * Fixed cost: 50% of the unit below R$12,50; three unpublished bands between
 * R$12,50 and R$79; nothing above R$79.
 */
const ML_FIXED_BANDS: FixedBand[] = [
  { upTo: 12.49, fixed: "halfPrice" },
  {
    upTo: 78.99,
    fixed: "unknown",
    note: "O Mercado Livre cobra um custo fixo nesta faixa em 3 subfaixas e não publica os valores. O lucro mostrado é o máximo possível.",
  },
  { upTo: null, fixed: 0 },
];

const ML_CATEGORY = "Todas as categorias";

export const PLATFORMS: Platform[] = [
  {
    id: "shopee",
    name: "Shopee",
    shortName: "Shopee",
    verifiedAt: FEES_VERIFIED_AT,
    sourceUrl: SOURCES.shopee,
    sourceLabel: "Política de Comissão Shopee (01/10/2026)",
    categories: { [ML_CATEGORY]: { commission: 0.2, fixed: 4.5 } },
    priceBands: SHOPEE_BANDS,
    caveats: [
      "A comissão da Shopee depende do preço do item, não da categoria.",
      "O subsídio Pix (5% a 8%) é desconto para o comprador e não muda o que o vendedor recebe.",
    ],
  },
  {
    id: "mercadolivre",
    name: "Mercado Livre",
    shortName: "M. Livre",
    verifiedAt: FEES_VERIFIED_AT,
    sourceUrl: SOURCES.mercadolivre,
    sourceLabel: "Taxas do Mercado Livre",
    categories: {
      [ML_CATEGORY]: { commission: 0.14, fixed: 0, fixedBands: ML_FIXED_BANDS },
    },
    premium: {
      label: "Anúncio Premium",
      note: "Anúncio Premium: comissão de 15% a 19% (aqui usamos 19%) com parcelamento em até 12x sem juros.",
      monthlyCost: null,
      categories: {
        [ML_CATEGORY]: { commission: 0.19, fixed: 0, fixedBands: ML_FIXED_BANDS },
      },
    },
    caveats: [
      "No anúncio Clássico a comissão oficial vai de 10% a 14% conforme a categoria; usamos 14% (o teto) porque o Mercado Livre não publica a tabela por categoria.",
      "Custo fixo existe só abaixo de R$79: 50% do valor até R$12,49; entre R$12,50 e R$78,99 os valores não são publicados.",
    ],
  },
  {
    id: "amazon",
    name: "Amazon",
    shortName: "Amazon",
    verifiedAt: FEES_VERIFIED_AT,
    sourceUrl: SOURCES.amazon,
    sourceLabel: "Preços e comissões Amazon",
    categories: {
      "Comidas e bebidas": { commission: 0.1, fixed: 0, minCommission: 1 },
      "Eletrodomésticos de linha branca": { commission: 0.11, fixed: 0, minCommission: 1 },
      "Saúde e cuidados pessoais": { commission: 0.12, fixed: 0, minCommission: 1 },
      "Bebidas alcoólicas": { commission: 0.11, fixed: 0, minCommission: 1 },
      "Pneus e rodas": { commission: 0.1, fixed: 0, minCommission: 1 },
      "Indústria e Ciência": { commission: 0.12, fixed: 0, minCommission: 1 },
      "Casa": { commission: 0.12, fixed: 0, minCommission: 2 },
      "Cozinha": { commission: 0.12, fixed: 0, minCommission: 2 },
      "Jardim e Piscina": { commission: 0.12, fixed: 0, minCommission: 2 },
      "Brinquedos e jogos": { commission: 0.12, fixed: 0, minCommission: 2 },
      "TV, áudio e cinema em casa": { commission: 0.1, fixed: 0, minCommission: 2 },
      "PC": { commission: 0.12, fixed: 0, minCommission: 2 },
      "Eletrônicos portáteis": { commission: 0.13, fixed: 0, minCommission: 2 },
      "Celulares": { commission: 0.11, fixed: 0, minCommission: 2 },
      "Câmera e fotografia": { commission: 0.11, fixed: 0, minCommission: 2 },
      "Videogames e consoles": { commission: 0.11, fixed: 0, minCommission: 2 },
      "Beleza": { commission: 0.13, fixed: 0, minCommission: 2 },
      "Beleza de luxo": { commission: 0.14, fixed: 0, minCommission: 2 },
      "Roupas e acessórios": { commission: 0.14, fixed: 0, minCommission: 2 },
      "Calçados, bolsas e óculos escuros": { commission: 0.14, fixed: 0, minCommission: 2 },
      "Relógios": { commission: 0.13, fixed: 0, minCommission: 2 },
      "Joias": { commission: 0.14, fixed: 0, minCommission: 2 },
      "Livros": { commission: 0.15, fixed: 0, minCommission: 2 },
      "Papelaria e Escritório": { commission: 0.13, fixed: 0, minCommission: 2 },
      "Ferramentas e Construção": { commission: 0.11, fixed: 0, minCommission: 2 },
      "Esportes, aventura e lazer": { commission: 0.12, fixed: 0, minCommission: 2 },
      "Peças e acessórios automotivos": { commission: 0.12, fixed: 0, minCommission: 2 },
      "Bagagem e acessórios de viagem": { commission: 0.14, fixed: 0, minCommission: 2 },
      "Produtos para bebês": { commission: 0.12, fixed: 0, minCommission: 2 },
      "Produtos para animais de estimação": { commission: 0.12, fixed: 0, minCommission: 2 },
      "Eletroportáteis de cuidado pessoal": { commission: 0.12, fixed: 0, minCommission: 2 },
      "Instrumentos musicais e acessórios": { commission: 0.12, fixed: 0, minCommission: 2 },
      "Vídeo e DVD": { commission: 0.15, fixed: 0, minCommission: 2 },
      "Música (CDs, LPs etc.)": { commission: 0.15, fixed: 0, minCommission: 2 },
      "Acessórios para eletrônicos e para PC": {
        commission: 0.15, fixed: 0, minCommission: 2,
        tier: { upTo: 100, rate: 0.15, excessRate: 0.1 },
      },
      "Móveis": {
        commission: 0.15, fixed: 0, minCommission: 2,
        tier: { upTo: 200, rate: 0.15, excessRate: 0.1 },
      },
      [DEFAULT_CATEGORY]: { commission: 0.15, fixed: 0, minCommission: 2 },
    },
    caveats: [
      "Não existe tarifa fixa por item no plano Profissional; há uma comissão mínima de R$1,00 ou R$2,00 conforme a categoria.",
      "O plano Individual cobra R$2,00 por item vendido e não está somado aqui (o Profissional é grátis no primeiro ano e R$19/mês depois).",
    ],
  },
  {
    id: "magalu",
    name: "Magalu",
    shortName: "Magalu",
    verifiedAt: FEES_VERIFIED_AT,
    sourceUrl: SOURCES.magalu,
    sourceLabel: "Tarifa por item Magalu (desde 10/09/2026)",
    categories: {
      [ML_CATEGORY]: { commission: 0.18, fixed: 5.5 },
    },
    caveats: [
      "Tarifa por item de R$5,50 desde 10/09/2026 nas categorias listadas pelo Magalu.",
      "Comissão padrão de 18%; novos vendedores têm 9,9% por 90 dias ou até R$100 mil em vendas. A comissão por categoria não é publicada em texto: confirme no portal do vendedor.",
    ],
  },
];

export function getPlatform(id: PlatformId): Platform {
  const platform = PLATFORMS.find((p) => p.id === id);
  if (!platform) throw new Error(`Plataforma desconhecida: ${id}`);
  return platform;
}

export interface CalcInput {
  platform: PlatformId;
  category: string;
  /** Sale price in BRL */
  price: number;
  /** Product cost in BRL */
  cost: number;
  /** Shipping paid by the seller in BRL (optional) */
  shipping?: number;
  /** Use the alternative listing type when available (Mercado Livre Premium) */
  premiumPlan?: boolean;
}

export interface CalcResult {
  platform: PlatformId;
  platformName: string;
  category: string;
  rule: FeeRule;
  price: number;
  cost: number;
  shipping: number;
  /** Commission charged by the platform, in BRL */
  platformFee: number;
  /** Fixed per-item fee, in BRL */
  fixedFee: number;
  /** price − cost */
  grossProfit: number;
  /** price − commission − fixed fee − cost − shipping */
  netProfit: number;
  /** netProfit / price, as a percentage (0 when price is 0) */
  margin: number;
  premiumPlan: boolean;
  /** Platform-specific warnings for this calculation */
  notes: string[];
}

function resolveRule(
  platform: Platform,
  category: string,
  premiumPlan: boolean
): FeeRule {
  const table =
    premiumPlan && platform.premium
      ? platform.premium.categories
      : platform.categories;
  return (
    table[category] ??
    table[DEFAULT_CATEGORY] ??
    Object.values(table)[0]
  );
}

function bandFor(price: number): PriceBand {
  const band = SHOPEE_BANDS.find((b) => b.upTo === null || price <= b.upTo);
  return band ?? SHOPEE_BANDS[SHOPEE_BANDS.length - 1];
}

/**
 * Commission and fixed fee for one sale. Never invents a number: when the
 * official table does not publish the fixed fee, it returns 0 and adds a note
 * so the UI can flag the result as a maximum.
 */
export function computeCharges(
  platform: Platform,
  category: string,
  premiumPlan: boolean,
  price: number
): { rule: FeeRule; platformFee: number; fixedFee: number; notes: string[] } {
  const notes: string[] = [];

  // Shopee: price bands replace the category table entirely.
  if (platform.priceBands) {
    const band = bandFor(price);
    const rule: FeeRule = { commission: band.commission, fixed: 0 };
    const commission = round2(price * band.commission);
    const fixed =
      band.fixed === "halfPrice" ? round2(price / 2) : round2(band.fixed);
    if (band.note) notes.push(band.note);
    return { rule: { ...rule, fixed }, platformFee: commission, fixedFee: price > 0 ? fixed : 0, notes };
  }

  const rule = resolveRule(platform, category, premiumPlan);

  let commission: number;
  if (rule.tier) {
    const first = Math.min(price, rule.tier.upTo);
    const excess = Math.max(0, price - rule.tier.upTo);
    commission = round2(first * rule.tier.rate + excess * rule.tier.excessRate);
  } else {
    commission = round2(price * rule.commission);
  }
  if (rule.minCommission && commission > 0 && commission < rule.minCommission) {
    commission = rule.minCommission;
    notes.push(`Comissão mínima de ${formatBRL(rule.minCommission)} aplicada.`);
  }

  let fixed = rule.fixed;
  if (rule.fixedBands) {
    const band = rule.fixedBands.find((b) => b.upTo === null || price <= b.upTo);
    if (band) {
      if (band.fixed === "halfPrice") fixed = round2(price / 2);
      else if (band.fixed === "unknown") {
        fixed = 0;
        if (band.note) notes.push(band.note);
      } else fixed = band.fixed;
    }
  }

  return {
    rule: { ...rule, fixed },
    platformFee: commission,
    fixedFee: price > 0 ? round2(fixed) : 0,
    notes,
  };
}

export function calculateFees(input: CalcInput): CalcResult {
  const platform = getPlatform(input.platform);
  const premiumPlan = Boolean(input.premiumPlan && platform.premium);

  const price = Math.max(0, input.price || 0);
  const cost = Math.max(0, input.cost || 0);
  const shipping = Math.max(0, input.shipping || 0);

  const { rule, platformFee, fixedFee, notes } = computeCharges(
    platform,
    input.category,
    premiumPlan,
    price
  );

  const grossProfit = round2(price - cost);
  const netProfit = round2(price - platformFee - fixedFee - cost - shipping);
  const margin = price > 0 ? round2((netProfit / price) * 100) : 0;

  return {
    platform: platform.id,
    platformName: platform.name,
    category: input.category,
    rule,
    price,
    cost,
    shipping,
    platformFee,
    fixedFee,
    grossProfit,
    netProfit,
    margin,
    premiumPlan,
    notes,
  };
}

/** Compare one product across all four platforms (Pro mode). */
export function compareAllPlatforms(
  input: Omit<CalcInput, "platform">
): CalcResult[] {
  return PLATFORMS.map((p) =>
    // Keep the caller's category only when the platform actually has it.
    calculateFees({
      ...input,
      platform: p.id,
      category: input.category in p.categories ? input.category : DEFAULT_CATEGORY,
    })
  );
}

/**
 * Breakeven price: the minimum sale price where net profit is zero.
 * The fixed fee can depend on the price (Shopee bands, Mercado Livre bands),
 * so this bisects instead of solving a closed form.
 */
export function breakevenPrice(
  platform: PlatformId,
  category: string,
  cost: number,
  shipping = 0,
  premiumPlan = false
): number {
  const p = getPlatform(platform);
  const netAt = (price: number) => {
    const { platformFee, fixedFee } = computeCharges(
      p,
      category,
      Boolean(premiumPlan && p.premium),
      price
    );
    return price - platformFee - fixedFee;
  };

  let low = 0;
  let high = Math.max(10, (cost + shipping) * 4, 100);
  // Grow the upper bound until a sale at that price covers cost + shipping.
  for (let i = 0; i < 40 && netAt(high) < cost + shipping; i++) high *= 2;

  for (let i = 0; i < 60; i++) {
    const mid = (low + high) / 2;
    if (netAt(mid) < cost + shipping) low = mid;
    else high = mid;
  }
  return round2(high);
}

export function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function formatBRL(n: number): string {
  return n.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
  });
}

export function formatPercent(n: number): string {
  return `${n.toLocaleString("pt-BR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })}%`;
}
