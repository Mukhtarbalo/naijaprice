export type Role = "consumer" | "vendor" | "admin";

export type VerificationStatus =
  | "Verified Price"
  | "Community Reported"
  | "Pending Verification"
  | "Expired Price";

export type MarketPrice = {
  market: string;
  price: number;
  change: number;
  status: VerificationStatus;
  lastUpdated: string;
  source?: string;
  confidence?: "High" | "Medium" | "Low";
};

export type Contributor = {
  name: string;
  badge: "Verified Contributor" | "Trusted Contributor" | "New Contributor";
  reputation: number;
  verifiedSubmissions: number;
  primaryMarket: string;
};

export const SAMPLE_CONTRIBUTORS: Contributor[] = [
  {
    name: "Amina S.",
    badge: "Verified Contributor",
    reputation: 95,
    verifiedSubmissions: 42,
    primaryMarket: "Nyanya Market",
  },
  {
    name: "Chidi O.",
    badge: "Trusted Contributor",
    reputation: 87,
    verifiedSubmissions: 26,
    primaryMarket: "Wuse Market",
  },
  {
    name: "Bola A.",
    badge: "Trusted Contributor",
    reputation: 82,
    verifiedSubmissions: 19,
    primaryMarket: "Garki Model Market",
  },
  {
    name: "You (Demo)",
    badge: "New Contributor",
    reputation: 30,
    verifiedSubmissions: 0,
    primaryMarket: "Wuse Market",
  },
];

export function getPriceConfidence(price: MarketPrice): "High" | "Medium" | "Low" {
  if (price.confidence) return price.confidence;
  if (price.status === "Verified Price") return "High";
  if (price.status === "Community Reported") return "Medium";
  return "Low";
}

export type LocalNames = {
  hausa?: string;
  yoruba?: string;
  igbo?: string;
  pidgin?: string;
};

export type Product = {
  id: string;
  name: string;
  unit: string;
  category: string;
  icon: string;
  localNames: LocalNames;
  prices: MarketPrice[];
  history: { month: string; price: number }[];
};

export type PriceAlert = {
  id: string;
  name: string;
  target: number;
  location: string;
  channel: "In-app" | "Email (planned)" | "WhatsApp (planned)" | "Push (planned)";
  createdAt: string;
};

export type SubmissionStatus = "Pending review" | "Approved" | "Flagged" | "Rejected";

export type PriceSubmission = {
  id: string;
  name: string;
  market: string;
  price: number;
  unit: string;
  date: string;
  photoName?: string;
  contributor: string;
  trustScore: number;
  status: SubmissionStatus;
  submittedAt: string;
};

export type VendorProfile = {
  businessName: string;
  market: string;
  specialty: string;
  phone: string;
  description: string;
  verified: boolean;
  rating: number;
};

export type VendorListing = {
  id: string;
  businessName: string;
  product: string;
  market: string;
  unit: string;
  price: number;
  updatedAt: string;
};

export type MarketDirectoryItem = {
  id: string;
  name: string;
  city: string;
  state: string;
  area: string;
  status: "Pilot" | "Planned";
  transportFrom: Record<string, number>;
};

export const USER_LOCATIONS = [
  "Wuse Market",
  "Garki Model Market",
  "Nyanya Market",
] as const;

export const INITIAL_MARKETS: MarketDirectoryItem[] = [
  {
    id: "wuse",
    name: "Wuse Market",
    city: "Abuja",
    state: "FCT",
    area: "Wuse, Municipal",
    status: "Pilot",
    transportFrom: { "Wuse Market": 0, "Garki Model Market": 1000, "Nyanya Market": 2200 },
  },
  {
    id: "garki",
    name: "Garki Model Market",
    city: "Abuja",
    state: "FCT",
    area: "Garki, Municipal",
    status: "Pilot",
    transportFrom: { "Wuse Market": 1000, "Garki Model Market": 0, "Nyanya Market": 1800 },
  },
  {
    id: "nyanya",
    name: "Nyanya Market",
    city: "Abuja",
    state: "FCT",
    area: "Nyanya, Municipal",
    status: "Pilot",
    transportFrom: { "Wuse Market": 2200, "Garki Model Market": 1800, "Nyanya Market": 0 },
  },
  {
    id: "kurmi",
    name: "Kurmi Market",
    city: "Kano",
    state: "Kano State",
    area: "Kano Municipal",
    status: "Planned",
    transportFrom: {},
  },
  {
    id: "sabon-gari",
    name: "Sabon Gari Market",
    city: "Kano",
    state: "Kano State",
    area: "Fagge",
    status: "Planned",
    transportFrom: {},
  },
  {
    id: "kaduna-central",
    name: "Kaduna Central Market",
    city: "Kaduna",
    state: "Kaduna State",
    area: "Kaduna North",
    status: "Planned",
    transportFrom: {},
  },
  {
    id: "sabon-tasha",
    name: "Sabon Tasha Market",
    city: "Kaduna",
    state: "Kaduna State",
    area: "Kaduna South",
    status: "Planned",
    transportFrom: {},
  },
  {
    id: "dutse",
    name: "Dutse Main Market",
    city: "Dutse",
    state: "Jigawa State",
    area: "Dutse",
    status: "Planned",
    transportFrom: {},
  },
];

export const INITIAL_CATEGORIES = ["Grains", "Oils", "Produce", "Protein"];

export const PILOT_MARKET_NAMES = ["Wuse Market", "Garki Model Market", "Nyanya Market"];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: "local-rice",
    name: "Local rice",
    unit: "50kg bag",
    category: "Grains",
    icon: "🌾",
    localNames: { hausa: "shinkafa", yoruba: "iresi", igbo: "osikapa", pidgin: "rice" },
    prices: [
      { market: "Wuse Market", price: 78500, change: -3.2, status: "Verified Price", lastUpdated: "Sample · 2d ago" },
      { market: "Garki Model Market", price: 82000, change: 1.4, status: "Community Reported", lastUpdated: "Sample · 3d ago" },
      { market: "Nyanya Market", price: 76000, change: -2.1, status: "Verified Price", lastUpdated: "Sample · 1d ago" },
    ],
    history: [
      { month: "Jan", price: 75000 },
      { month: "Feb", price: 79000 },
      { month: "Mar", price: 82000 },
      { month: "Apr", price: 84500 },
      { month: "May", price: 80200 },
      { month: "Jun", price: 78500 },
    ],
  },
  {
    id: "palm-oil",
    name: "Palm oil",
    unit: "5 litres",
    category: "Oils",
    icon: "🫙",
    localNames: { hausa: "man ja", yoruba: "epo pupa", igbo: "mmanu nri", pidgin: "red oil" },
    prices: [
      { market: "Wuse Market", price: 14200, change: 2.8, status: "Community Reported", lastUpdated: "Sample · 2d ago" },
      { market: "Garki Model Market", price: 13800, change: -1.3, status: "Verified Price", lastUpdated: "Sample · 1d ago" },
      { market: "Nyanya Market", price: 15000, change: 0.6, status: "Pending Verification", lastUpdated: "Sample · 5d ago" },
    ],
    history: [
      { month: "Jan", price: 12500 },
      { month: "Feb", price: 13100 },
      { month: "Mar", price: 13600 },
      { month: "Apr", price: 14500 },
      { month: "May", price: 14100 },
      { month: "Jun", price: 14200 },
    ],
  },
  {
    id: "white-beans",
    name: "White beans",
    unit: "paint bucket",
    category: "Grains",
    icon: "🫘",
    localNames: { hausa: "wake", yoruba: "ewa", igbo: "agwa", pidgin: "beans" },
    prices: [
      { market: "Wuse Market", price: 8900, change: -0.8, status: "Verified Price", lastUpdated: "Sample · 1d ago" },
      { market: "Garki Model Market", price: 9400, change: 2.1, status: "Community Reported", lastUpdated: "Sample · 3d ago" },
      { market: "Nyanya Market", price: 8200, change: -4.4, status: "Verified Price", lastUpdated: "Sample · 1d ago" },
    ],
    history: [
      { month: "Jan", price: 9800 },
      { month: "Feb", price: 9600 },
      { month: "Mar", price: 9300 },
      { month: "Apr", price: 9100 },
      { month: "May", price: 8950 },
      { month: "Jun", price: 8900 },
    ],
  },
  {
    id: "garri-white",
    name: "Garri (white)",
    unit: "paint bucket",
    category: "Grains",
    icon: "🌽",
    localNames: { hausa: "gari", yoruba: "garri", igbo: "garri", pidgin: "garri" },
    prices: [
      { market: "Wuse Market", price: 3400, change: 3.4, status: "Verified Price", lastUpdated: "Sample · 2d ago" },
      { market: "Garki Model Market", price: 3150, change: -0.5, status: "Verified Price", lastUpdated: "Sample · 1d ago" },
      { market: "Nyanya Market", price: 3600, change: 1.2, status: "Community Reported", lastUpdated: "Sample · 4d ago" },
    ],
    history: [
      { month: "Jan", price: 2900 },
      { month: "Feb", price: 3000 },
      { month: "Mar", price: 3250 },
      { month: "Apr", price: 3500 },
      { month: "May", price: 3350 },
      { month: "Jun", price: 3400 },
    ],
  },
  {
    id: "tomatoes",
    name: "Tomatoes",
    unit: "medium basket",
    category: "Produce",
    icon: "🍅",
    localNames: { hausa: "tumatir", yoruba: "tomato", igbo: "tomato", pidgin: "tomato" },
    prices: [
      { market: "Wuse Market", price: 12500, change: 5.2, status: "Community Reported", lastUpdated: "Sample · 1d ago" },
      { market: "Garki Model Market", price: 11800, change: 2.6, status: "Verified Price", lastUpdated: "Sample · 2d ago" },
      { market: "Nyanya Market", price: 10900, change: -1.8, status: "Verified Price", lastUpdated: "Sample · 1d ago" },
    ],
    history: [
      { month: "Jan", price: 9200 },
      { month: "Feb", price: 10100 },
      { month: "Mar", price: 11400 },
      { month: "Apr", price: 12800 },
      { month: "May", price: 12100 },
      { month: "Jun", price: 11750 },
    ],
  },
  {
    id: "groundnut-oil",
    name: "Groundnut oil",
    unit: "5 litres",
    category: "Oils",
    icon: "🥜",
    localNames: { hausa: "man gyada", yoruba: "ororo", igbo: "mmanu ahuekere", pidgin: "groundnut oil" },
    prices: [
      { market: "Wuse Market", price: 16800, change: 1.1, status: "Verified Price", lastUpdated: "Sample · 3d ago" },
      { market: "Garki Model Market", price: 15900, change: -2.2, status: "Verified Price", lastUpdated: "Sample · 1d ago" },
      { market: "Nyanya Market", price: 17200, change: 1.9, status: "Expired Price", lastUpdated: "Sample · 9d ago" },
    ],
    history: [
      { month: "Jan", price: 15200 },
      { month: "Feb", price: 15800 },
      { month: "Mar", price: 16500 },
      { month: "Apr", price: 17100 },
      { month: "May", price: 16600 },
      { month: "Jun", price: 16800 },
    ],
  },
  {
    id: "onions",
    name: "Onions",
    unit: "medium basket",
    category: "Produce",
    icon: "🧅",
    localNames: { hausa: "albasa", yoruba: "alubosa", igbo: "yabasi", pidgin: "onion" },
    prices: [
      { market: "Wuse Market", price: 9800, change: -1.5, status: "Verified Price", lastUpdated: "Sample · 2d ago" },
      { market: "Garki Model Market", price: 10300, change: 0.9, status: "Community Reported", lastUpdated: "Sample · 3d ago" },
      { market: "Nyanya Market", price: 9200, change: -3.1, status: "Verified Price", lastUpdated: "Sample · 1d ago" },
    ],
    history: [
      { month: "Jan", price: 11200 },
      { month: "Feb", price: 10800 },
      { month: "Mar", price: 10400 },
      { month: "Apr", price: 10100 },
      { month: "May", price: 9900 },
      { month: "Jun", price: 9600 },
    ],
  },
  {
    id: "eggs",
    name: "Eggs",
    unit: "crate of 30",
    category: "Protein",
    icon: "🥚",
    localNames: { hausa: "kwai", yoruba: "eyin", igbo: "akwa", pidgin: "egg" },
    prices: [
      { market: "Wuse Market", price: 6200, change: 1.8, status: "Verified Price", lastUpdated: "Sample · 1d ago" },
      { market: "Garki Model Market", price: 6000, change: -0.4, status: "Verified Price", lastUpdated: "Sample · 1d ago" },
      { market: "Nyanya Market", price: 6400, change: 2.2, status: "Community Reported", lastUpdated: "Sample · 2d ago" },
    ],
    history: [
      { month: "Jan", price: 5400 },
      { month: "Feb", price: 5600 },
      { month: "Mar", price: 5900 },
      { month: "Apr", price: 6100 },
      { month: "May", price: 6150 },
      { month: "Jun", price: 6200 },
    ],
  },
];

export const SAMPLE_HISTORY_POINTS = INITIAL_PRODUCTS[0].history.map((h) => ({
  label: h.month,
  rice: h.price,
  forecast: h.month === "Jun" ? h.price : (null as number | null),
}));

export const money = (n: number) => `₦${Math.round(n).toLocaleString("en-NG")}`;

export const cheapestPrice = (product: Product): MarketPrice =>
  product.prices.reduce((a, b) => (a.price <= b.price ? a : b));

export const highestPrice = (product: Product): MarketPrice =>
  product.prices.reduce((a, b) => (a.price >= b.price ? a : b));

export function matchesProductQuery(product: Product, rawQuery: string): { match: boolean; matchedLocal?: string } {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return { match: true };
  if (product.name.toLowerCase().includes(q) || product.category.toLowerCase().includes(q)) {
    return { match: true };
  }
  for (const [lang, word] of Object.entries(product.localNames)) {
    if (word && word.toLowerCase().includes(q)) {
      return { match: true, matchedLocal: `${lang.charAt(0).toUpperCase() + lang.slice(1)}: "${word}"` };
    }
  }
  return { match: false };
}

export type IntelligenceRating =
  | "Excellent Deal"
  | "Good Deal"
  | "Fair Price"
  | "Expensive"
  | "Overpriced";

export function getPriceIntelligence(product: Product) {
  const best = cheapestPrice(product);
  const high = highestPrice(product);
  const avg = product.prices.reduce((s, p) => s + p.price, 0) / Math.max(1, product.prices.length);
  const diffPct = ((best.price - avg) / avg) * 100; // negative = cheaper than avg
  const lowestRecorded = Math.min(...product.history.map((h) => h.price), best.price);

  let rating: IntelligenceRating = "Fair Price";
  if (diffPct <= -5) rating = "Excellent Deal";
  else if (diffPct <= -2) rating = "Good Deal";
  else if (diffPct >= 5) rating = "Overpriced";
  else if (diffPct >= 2) rating = "Expensive";

  return {
    best,
    high,
    avg: Math.round(avg),
    diffPct: Number(diffPct.toFixed(1)),
    rating,
    lowestRecorded,
    savings: high.price - best.price,
  };
}

export function getTransportFee(
  fromMarket: string,
  toMarket: string,
  markets: MarketDirectoryItem[] = INITIAL_MARKETS,
): number {
  if (fromMarket === toMarket) return 0;
  const target = markets.find((m) => m.name === toMarket);
  return target?.transportFrom[fromMarket] ?? 1500;
}

export function calculateBasketByMarket(
  basket: Record<string, number>,
  products: Product[],
  userLocation = "Wuse Market",
  markets: MarketDirectoryItem[] = INITIAL_MARKETS,
) {
  const pilotNames = PILOT_MARKET_NAMES;
  const entries = Object.entries(basket);

  const singleMarketOptions = pilotNames
    .map((market) => {
      const subtotal = entries.reduce((sum, [name, qty]) => {
        const product = products.find((p) => p.name === name);
        const match = product?.prices.find((mp) => mp.market === market);
        return sum + (match?.price ?? 0) * qty;
      }, 0);
      const transport = entries.length > 0 ? getTransportFee(userLocation, market, markets) : 0;
      return { market, subtotal, transport, total: subtotal + transport };
    })
    .sort((a, b) => a.total - b.total);

  // Split-market strategy: buy each item at its lowest market + transport to each distinct market visited
  const usedMarkets = new Set<string>();
  const splitSubtotal = entries.reduce((sum, [name, qty]) => {
    const product = products.find((p) => p.name === name);
    if (!product) return sum;
    const best = cheapestPrice(product);
    usedMarkets.add(best.market);
    return sum + best.price * qty;
  }, 0);
  const splitTransport = Array.from(usedMarkets).reduce(
    (sum, market) => sum + getTransportFee(userLocation, market, markets),
    0,
  );
  const splitTotal = splitSubtotal + splitTransport;

  return {
    singleMarketOptions,
    bestSingle: singleMarketOptions[0] ?? { market: userLocation, subtotal: 0, transport: 0, total: 0 },
    worstSingle:
      singleMarketOptions[singleMarketOptions.length - 1] ?? {
        market: userLocation,
        subtotal: 0,
        transport: 0,
        total: 0,
      },
    split: {
      markets: Array.from(usedMarkets),
      subtotal: splitSubtotal,
      transport: splitTransport,
      total: splitTotal,
    },
    recommendSplit: entries.length > 0 && usedMarkets.size > 1 && splitTotal < (singleMarketOptions[0]?.total ?? Infinity),
  };
}

export function recommendBudgetBasket(budget: number, products: Product[]) {
  // Prioritize everyday staples first, greedy fit inside budget
  const priorityOrder = [
    "White beans",
    "Garri (white)",
    "Eggs",
    "Onions",
    "Tomatoes",
    "Palm oil",
    "Local rice",
    "Groundnut oil",
  ];
  const ordered = [...products].sort(
    (a, b) => priorityOrder.indexOf(a.name) - priorityOrder.indexOf(b.name),
  );
  const picks: { product: Product; qty: number; market: string; unitPrice: number }[] = [];
  let remaining = budget;

  for (const product of ordered) {
    const best = cheapestPrice(product);
    if (best.price <= remaining) {
      picks.push({ product, qty: 1, market: best.market, unitPrice: best.price });
      remaining -= best.price;
    }
  }
  const total = budget - remaining;
  return { picks, total, remaining };
}

export function loadSaved<T>(key: string, initial: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : initial;
  } catch {
    return initial;
  }
}

export function saveLocal(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted browsing contexts
  }
}
