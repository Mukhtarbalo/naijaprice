export type Role = "consumer" | "vendor" | "admin";

export type MarketPrice = {
  market: string;
  price: number;
  change: number;
};

export type Product = {
  id: string;
  name: string;
  unit: string;
  category: string;
  icon: string;
  prices: MarketPrice[];
};

export type PriceAlert = {
  id: string;
  name: string;
  target: number;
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
  status: SubmissionStatus;
  submittedAt: string;
};

export type VendorProfile = {
  businessName: string;
  market: string;
  specialty: string;
  phone: string;
  description: string;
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
};

export const INITIAL_MARKETS: MarketDirectoryItem[] = [
  { id: "wuse", name: "Wuse Market", city: "Abuja", state: "FCT", area: "Wuse, Municipal", status: "Pilot" },
  { id: "garki", name: "Garki Model Market", city: "Abuja", state: "FCT", area: "Garki, Municipal", status: "Pilot" },
  { id: "nyanya", name: "Nyanya Market", city: "Abuja", state: "FCT", area: "Nyanya, Municipal", status: "Pilot" },
  { id: "kurmi", name: "Kurmi Market", city: "Kano", state: "Kano State", area: "Kano Municipal", status: "Planned" },
  { id: "sabon-gari", name: "Sabon Gari Market", city: "Kano", state: "Kano State", area: "Fagge", status: "Planned" },
  { id: "kaduna-central", name: "Kaduna Central Market", city: "Kaduna", state: "Kaduna State", area: "Kaduna North", status: "Planned" },
  { id: "sabon-tasha", name: "Sabon Tasha Market", city: "Kaduna", state: "Kaduna State", area: "Kaduna South", status: "Planned" },
  { id: "dutse", name: "Dutse Main Market", city: "Dutse", state: "Jigawa State", area: "Dutse", status: "Planned" },
];

export const INITIAL_CATEGORIES = ["Grains", "Oils", "Produce", "Protein"];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: "local-rice",
    name: "Local rice",
    unit: "50kg bag",
    category: "Grains",
    icon: "🌾",
    prices: [
      { market: "Wuse Market", price: 78500, change: -3.2 },
      { market: "Garki Model Market", price: 82000, change: 1.4 },
      { market: "Nyanya Market", price: 76000, change: -2.1 },
    ],
  },
  {
    id: "palm-oil",
    name: "Palm oil",
    unit: "5 litres",
    category: "Oils",
    icon: "🫙",
    prices: [
      { market: "Wuse Market", price: 14200, change: 2.8 },
      { market: "Garki Model Market", price: 13800, change: -1.3 },
      { market: "Nyanya Market", price: 15000, change: 0.6 },
    ],
  },
  {
    id: "white-beans",
    name: "White beans",
    unit: "paint bucket",
    category: "Grains",
    icon: "🫘",
    prices: [
      { market: "Wuse Market", price: 8900, change: -0.8 },
      { market: "Garki Model Market", price: 9400, change: 2.1 },
      { market: "Nyanya Market", price: 8200, change: -4.4 },
    ],
  },
  {
    id: "garri-white",
    name: "Garri (white)",
    unit: "paint bucket",
    category: "Grains",
    icon: "🌽",
    prices: [
      { market: "Wuse Market", price: 3400, change: 3.4 },
      { market: "Garki Model Market", price: 3150, change: -0.5 },
      { market: "Nyanya Market", price: 3600, change: 1.2 },
    ],
  },
  {
    id: "tomatoes",
    name: "Tomatoes",
    unit: "medium basket",
    category: "Produce",
    icon: "🍅",
    prices: [
      { market: "Wuse Market", price: 12500, change: 5.2 },
      { market: "Garki Model Market", price: 11800, change: 2.6 },
      { market: "Nyanya Market", price: 10900, change: -1.8 },
    ],
  },
  {
    id: "groundnut-oil",
    name: "Groundnut oil",
    unit: "5 litres",
    category: "Oils",
    icon: "🥜",
    prices: [
      { market: "Wuse Market", price: 16800, change: 1.1 },
      { market: "Garki Model Market", price: 15900, change: -2.2 },
      { market: "Nyanya Market", price: 17200, change: 1.9 },
    ],
  },
  {
    id: "onions",
    name: "Onions",
    unit: "medium basket",
    category: "Produce",
    icon: "🧅",
    prices: [
      { market: "Wuse Market", price: 9800, change: -1.5 },
      { market: "Garki Model Market", price: 10300, change: 0.9 },
      { market: "Nyanya Market", price: 9200, change: -3.1 },
    ],
  },
  {
    id: "eggs",
    name: "Eggs",
    unit: "crate of 30",
    category: "Protein",
    icon: "🥚",
    prices: [
      { market: "Wuse Market", price: 6200, change: 1.8 },
      { market: "Garki Model Market", price: 6000, change: -0.4 },
      { market: "Nyanya Market", price: 6400, change: 2.2 },
    ],
  },
];

export const SAMPLE_HISTORY_POINTS = [
  { label: "Jan", rice: 84000, beans: 9800, tomatoes: 9500, forecast: null as number | null },
  { label: "Feb", rice: 86500, beans: 9600, tomatoes: 10200, forecast: null as number | null },
  { label: "Mar", rice: 83000, beans: 9300, tomatoes: 11400, forecast: null as number | null },
  { label: "Apr", rice: 81200, beans: 9100, tomatoes: 12100, forecast: null as number | null },
  { label: "May", rice: 79400, beans: 8950, tomatoes: 11900, forecast: null as number | null },
  { label: "Jun", rice: 78500, beans: 8900, tomatoes: 11700, forecast: 78500 as number | null },
  { label: "Jul*", rice: null as number | null, beans: null as number | null, tomatoes: null as number | null, forecast: 77200 },
  { label: "Aug*", rice: null as number | null, beans: null as number | null, tomatoes: null as number | null, forecast: 76100 },
];

export const PILOT_MARKET_NAMES = ["Wuse Market", "Garki Model Market", "Nyanya Market"];

export const money = (n: number) => `₦${Math.round(n).toLocaleString("en-NG")}`;

export const cheapestPrice = (product: Product): MarketPrice =>
  product.prices.reduce((a, b) => (a.price <= b.price ? a : b));

export const highestPrice = (product: Product): MarketPrice =>
  product.prices.reduce((a, b) => (a.price >= b.price ? a : b));

export function calculateBasketByMarket(
  basket: Record<string, number>,
  products: Product[],
  markets: string[] = PILOT_MARKET_NAMES,
) {
  return markets
    .map((market) => {
      const total = Object.entries(basket).reduce((sum, [name, qty]) => {
        const product = products.find((p) => p.name === name);
        const match = product?.prices.find((mp) => mp.market === market);
        return sum + (match?.price ?? 0) * qty;
      }, 0);
      return { market, total };
    })
    .sort((a, b) => a.total - b.total);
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
