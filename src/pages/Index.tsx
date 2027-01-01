import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  Bell,
  Check,
  CircleDollarSign,
  CircleHelp,
  Compass,
  Home,
  MapPin,
  Menu,
  Package,
  Plus,
  Scale,
  Search,
  ShieldCheck,
  ShoppingBasket,
  Sparkles,
  Store,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { AiShoppingAssistant } from "@/components/AiShoppingAssistant";
import { ConsumerBasket } from "@/components/ConsumerBasket";
import { MarketInsights } from "@/components/MarketInsights";
import {
  AlertModal,
  SubmissionModal,
  VendorListingModal,
} from "@/components/PriceLensModals";
import { ProductDetailModal } from "@/components/ProductDetailModal";
import {
  AdminMarketsPanel,
  AdminSubmissionsPanel,
  AdminUsersPanel,
  VendorListingsPanel,
  VendorProfilePanel,
} from "@/components/VendorAndAdmin";
import {
  calculateBasketByMarket,
  cheapestPrice,
  getPriceConfidence,
  getPriceIntelligence,
  INITIAL_CATEGORIES,
  INITIAL_MARKETS,
  INITIAL_PRODUCTS,
  loadSaved,
  matchesProductQuery,
  money,
  saveLocal,
  USER_LOCATIONS,
  type MarketDirectoryItem,
  type PriceAlert,
  type PriceSubmission,
  type Product,
  type Role,
  type SubmissionStatus,
  type VendorListing,
  type VendorProfile,
} from "@/data/priceLensData";

const TODAY = new Date().toISOString().slice(0, 10);

export default function Index() {
  const [role, setRole] = useState<Role>(() => loadSaved<Role>("pl-role", "consumer"));
  const [userLocation, setUserLocation] = useState<string>(() =>
    loadSaved<string>("pl-location", USER_LOCATIONS[0]),
  );
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All items");
  const [tab, setTab] = useState("Overview");
  const [mobileMenu, setMobileMenu] = useState(false);

  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [liveDb, setLiveDb] = useState(false);
  const [authRole, setAuthRole] = useState<Role | null>(null);
  const [categories, setCategories] = useState<string[]>(() =>
    loadSaved("pl-categories", INITIAL_CATEGORIES),
  );
  const [markets, setMarkets] = useState<MarketDirectoryItem[]>(() =>
    loadSaved("pl-markets", INITIAL_MARKETS),
  );
  const [basket, setBasket] = useState<Record<string, number>>(() =>
    loadSaved("pl-basket", { "Local rice": 1, Tomatoes: 1, "White beans": 2 }),
  );
  const [budget, setBudget] = useState<number>(() => loadSaved("pl-budget", 115000));
  const [alerts, setAlerts] = useState<PriceAlert[]>(() =>
    loadSaved("pl-alerts", [
      {
        id: "a1",
        name: "Local rice",
        target: 76500,
        location: "Nyanya Market",
        channel: "In-app",
        createdAt: TODAY,
      },
      {
        id: "a2",
        name: "Palm oil",
        target: 13000,
        location: "Wuse Market",
        channel: "In-app",
        createdAt: TODAY,
      },
    ]),
  );
  const [submissions, setSubmissions] = useState<PriceSubmission[]>(() =>
    loadSaved("pl-submissions", [
      {
        id: "s1",
        name: "White beans",
        market: "Nyanya Market",
        price: 8200,
        unit: "paint bucket",
        date: TODAY,
        contributor: "Amina S.",
        trustScore: 92,
        status: "Pending review",
        submittedAt: TODAY,
      },
      {
        id: "s2",
        name: "Local rice",
        market: "Wuse Market",
        price: 78500,
        unit: "50kg bag",
        date: TODAY,
        contributor: "Chidi O.",
        trustScore: 88,
        status: "Approved",
        submittedAt: TODAY,
      },
    ]),
  );
  const [vendorProfile, setVendorProfile] = useState<VendorProfile>(() =>
    loadSaved("pl-vendor-profile", {
      businessName: "Kasuwa Essentials",
      market: "Wuse Market",
      specialty: "Grains & cooking oils",
      phone: "",
      description: "Quality staple food items measured accurately.",
      verified: true,
      rating: 4.7,
    }),
  );
  const [vendors, setVendors] = useState<VendorListing[]>(() =>
    loadSaved("pl-vendors", []),
  );

  // Modal state
  const [showForm, setShowForm] = useState(false);
  const [alertForm, setAlertForm] = useState(false);
  const [vendorForm, setVendorForm] = useState(false);
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);

  // Submission form state
  const [formName, setFormName] = useState("");
  const [formPrice, setFormPrice] = useState("");
  const [formMarket, setFormMarket] = useState("Wuse Market");
  const [formUnit, setFormUnit] = useState("");
  const [formDate, setFormDate] = useState(TODAY);
  const [photoName, setPhotoName] = useState("");

  // Alert form state
  const [alertName, setAlertName] = useState(products[0].name);
  const [alertTarget, setAlertTarget] = useState("");

  // Vendor listing form state
  const [vendorName, setVendorName] = useState(vendorProfile.businessName);
  const [vendorProduct, setVendorProduct] = useState("");
  const [vendorMarket, setVendorMarket] = useState(vendorProfile.market);
  const [vendorUnit, setVendorUnit] = useState("50kg bag");
  const [vendorPrice, setVendorPrice] = useState("");

  // Load live catalog and authenticated Neon data when available
  useEffect(() => {
    let active = true;
    const syncLive = async () => {
      try {
        const res = await fetch("/api/products");
        if (res.ok) {
          const data = (await res.json()) as { products?: Product[] };
          if (active && Array.isArray(data.products) && data.products.length > 0) {
            setProducts(data.products);
            setLiveDb(true);
          }
        }
      } catch {
        // Keep bundled fallback when offline
      }

      try {
        const meRes = await fetch("/api/me");
        if (meRes.ok) {
          const me = (await meRes.json()) as { role?: Role };
          if (active && me.role) {
            setAuthRole(me.role);
            setRole(me.role);
          }
        }
      } catch {
        // Not signed in
      }
    };
    syncLive();
    return () => {
      active = false;
    };
  }, []);

  const switchRole = (nextRole: Role) => {
    setRole(nextRole);
    saveLocal("pl-role", nextRole);
    setTab("Overview");
    toast.info(`Switched to ${nextRole} demo preview`);
  };

  const changeLocation = (loc: string) => {
    setUserLocation(loc);
    saveLocal("pl-location", loc);
    toast.success(`Location set to ${loc}`);
  };

  const nav =
    role === "consumer"
      ? ["Overview", "Compare prices", "My basket", "Price alerts", "Insights"]
      : role === "vendor"
        ? ["Overview", "My listings", "Business profile", "Market insights"]
        : ["Overview", "Submissions", "Users & vendors", "Market data", "Reports"];

  const filteredWithMatches = useMemo(
    () =>
      products
        .map((p) => ({ product: p, q: matchesProductQuery(p, query) }))
        .filter(({ product, q }) => (category === "All items" || product.category === category) && q.match),
    [category, products, query],
  );

  const basketAnalysis = useMemo(
    () => calculateBasketByMarket(basket, products, userLocation, markets),
    [basket, products, userLocation, markets],
  );
  const bestBasketTotal = basketAnalysis.recommendSplit
    ? basketAnalysis.split.total
    : basketAnalysis.bestSingle.total;
  const basketSavings = Math.max(0, basketAnalysis.worstSingle.total - bestBasketTotal);

  const triggeredAlerts = useMemo(
    () =>
      alerts.filter((a) => {
        const p = products.find((x) => x.name === a.name);
        return p ? cheapestPrice(p).price <= a.target : false;
      }),
    [alerts, products],
  );

  const updateBasket = (name: string, qty: number) => {
    const next = { ...basket };
    if (qty <= 0) delete next[name];
    else next[name] = qty;
    setBasket(next);
    saveLocal("pl-basket", next);
  };

  const updateBudget = (value: number) => {
    setBudget(value);
    saveLocal("pl-budget", value);
  };

  const addAlert = () => {
    const target = Number(alertTarget);
    if (!Number.isFinite(target) || target < 1) {
      return toast.error("Enter a valid target price");
    }
    const next: PriceAlert[] = [
      ...alerts,
      {
        id: `a-${Date.now()}`,
        name: alertName,
        target,
        location: userLocation,
        channel: "In-app",
        createdAt: TODAY,
      },
    ];
    setAlerts(next);
    saveLocal("pl-alerts", next);
    setAlertForm(false);
    setAlertTarget("");
    const product = products.find((p) => p.name === alertName);
    if (product && cheapestPrice(product).price <= target) {
      toast.success(`Alert saved — ${alertName} is already at or below ${money(target)}!`);
    } else {
      toast.success("In-app price alert saved");
    }
  };

  const addSubmission = async () => {
    const price = Number(formPrice);
    if (!formName.trim() || !formUnit.trim() || !Number.isFinite(price) || price < 1 || !formDate) {
      return toast.error("Enter product, market, valid price, unit, and date");
    }

    let savedToDb = false;
    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productName: formName.trim(),
          marketId: formMarket,
          price,
          unit: formUnit.trim(),
        }),
      });
      if (res.ok) savedToDb = true;
    } catch {
      // Fallback to local state when unauthenticated or offline
    }

    const next: PriceSubmission[] = [
      {
        id: `s-${Date.now()}`,
        name: formName.trim(),
        market: formMarket,
        price,
        unit: formUnit.trim(),
        date: formDate,
        photoName: photoName || undefined,
        contributor: authRole ? "Verified Account" : "You (Demo)",
        trustScore: authRole ? 80 : 75,
        status: "Pending review",
        submittedAt: TODAY,
      },
      ...submissions,
    ];
    setSubmissions(next);
    saveLocal("pl-submissions", next);
    setShowForm(false);
    setFormName("");
    setFormPrice("");
    setFormUnit("");
    setFormDate(TODAY);
    setPhotoName("");
    toast.success(
      savedToDb
        ? "Price submitted directly to Neon for admin review!"
        : "Price saved locally for review (sign in to sync to Neon)",
    );
  };

  const addVendorListing = async () => {
    const price = Number(vendorPrice);
    if (!vendorName.trim() || !vendorProduct.trim() || !vendorUnit.trim() || !Number.isFinite(price) || price < 1) {
      return toast.error("Complete every field with a valid price");
    }

    let savedToDb = false;
    try {
      const res = await fetch("/api/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessName: vendorName.trim(),
          productName: vendorProduct.trim(),
          marketId: vendorMarket,
          price,
          unit: vendorUnit.trim(),
        }),
      });
      if (res.ok) savedToDb = true;
    } catch {
      // Local fallback when not signed in as vendor
    }

    const next: VendorListing[] = [
      {
        id: `v-${Date.now()}`,
        businessName: vendorName.trim(),
        product: vendorProduct.trim(),
        market: vendorMarket,
        unit: vendorUnit.trim(),
        price,
        updatedAt: TODAY,
      },
      ...vendors,
    ];
    setVendors(next);
    saveLocal("pl-vendors", next);
    setVendorProduct("");
    setVendorPrice("");
    setVendorForm(false);
    toast.success(
      savedToDb
        ? "Vendor listing saved directly to Neon!"
        : "Vendor listing saved locally (sign in as vendor to sync to Neon)",
    );
  };

  const updateVendorPrice = (id: string, price: number) => {
    const next = vendors.map((v) => (v.id === id ? { ...v, price, updatedAt: TODAY } : v));
    setVendors(next);
    saveLocal("pl-vendors", next);
    toast.success("Listing price updated");
  };

  const deleteVendorListing = (id: string) => {
    const next = vendors.filter((v) => v.id !== id);
    setVendors(next);
    saveLocal("pl-vendors", next);
    toast.success("Listing removed");
  };

  const saveVendorProfile = (next: VendorProfile) => {
    if (!next.businessName.trim()) {
      return toast.error("Business name is required");
    }
    setVendorProfile(next);
    setVendorName(next.businessName);
    setVendorMarket(next.market);
    saveLocal("pl-vendor-profile", next);
    toast.success("Business profile saved");
  };

  const reviewSubmission = (id: string, status: SubmissionStatus) => {
    const next = submissions.map((s) =>
      s.id === id
        ? {
            ...s,
            status,
            trustScore:
              status === "Approved"
                ? Math.min(100, s.trustScore + 2)
                : status === "Rejected"
                  ? Math.max(10, s.trustScore - 5)
                  : s.trustScore,
          }
        : s,
    );
    setSubmissions(next);
    saveLocal("pl-submissions", next);
    toast.success(`Submission marked as ${status}`);
  };

  const addCategory = (cat: string) => {
    if (categories.some((c) => c.toLowerCase() === cat.toLowerCase())) {
      return toast.error("Category already exists");
    }
    const next = [...categories, cat];
    setCategories(next);
    saveLocal("pl-categories", next);
    toast.success(`Added category "${cat}"`);
  };

  const removeCategory = (cat: string) => {
    const next = categories.filter((c) => c !== cat);
    setCategories(next);
    saveLocal("pl-categories", next);
    toast.success(`Removed category "${cat}"`);
  };

  const addMarket = (market: MarketDirectoryItem) => {
    const next = [...markets, market];
    setMarkets(next);
    saveLocal("pl-markets", next);
    toast.success(`Added ${market.name}`);
  };

  const pendingCount = submissions.filter((s) => s.status === "Pending review").length;

  const jumpToConsumerTab = (targetTab: string) => {
    setRole("consumer");
    setTab(targetTab);
    document.getElementById("dashboard")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#f6f7f5] pb-24 text-[#23342b] sm:pb-0">
      <header className="sticky top-0 z-40 border-b border-[#e8e6dc] bg-[#fffefa]/95 backdrop-blur">
        <div className="mx-auto flex h-[64px] max-w-[1440px] items-center justify-between px-4 sm:h-[72px] sm:px-8">
          <a href="#home" className="flex shrink-0 items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-2xl bg-[#147b55] text-white sm:h-10 sm:w-10">
              <Search size={20} strokeWidth={2.6} />
            </div>
            <span className="text-[20px] font-extrabold tracking-[-0.8px] text-[#164e3a] sm:text-[22px]">
              Naija<span className="text-[#16835b]">Price</span>
            </span>
          </a>

          <nav className="hidden items-center gap-7 lg:flex">
            <a className="text-sm font-semibold text-[#516056] hover:text-[#147b55]" href="#dashboard">
              Explore prices
            </a>
            <a
              className="text-sm font-semibold text-[#516056] hover:text-[#147b55]"
              href="#dashboard"
              onClick={() =>
                setTab(role === "consumer" ? "Insights" : role === "vendor" ? "Market insights" : "Reports")
              }
            >
              Price Intelligence
            </a>
            <a className="text-sm font-semibold text-[#516056] hover:text-[#147b55]" href="#impact">
              Our impact
            </a>
            <a className="text-sm font-semibold text-[#516056] hover:text-[#147b55]" href="#plans">
              For business
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <a
              href="/login"
              className="hidden rounded-xl px-3 py-2 text-sm font-bold text-[#42604b] hover:bg-[#f1f5ee] sm:block"
            >
              Log in
            </a>
            <a
              href="/signup"
              className="hidden rounded-xl bg-[#147b55] px-3.5 py-2.5 text-sm font-bold text-white hover:bg-[#0f6848] sm:block"
            >
              Create account
            </a>
            <button
              onClick={() => setMobileMenu(!mobileMenu)}
              className="rounded-xl p-2 lg:hidden"
              aria-label="Toggle navigation"
            >
              {mobileMenu ? <X /> : <Menu />}
            </button>
            <button
              onClick={() => jumpToConsumerTab("Price alerts")}
              className="relative rounded-xl border border-[#e8e6dc] bg-white p-2.5 text-[#147b55]"
              aria-label="Alerts"
            >
              <Bell size={19} />
              {triggeredAlerts.length > 0 && (
                <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-[#e6a43b] px-1 text-[9px] font-bold text-white">
                  {triggeredAlerts.length}
                </span>
              )}
            </button>
          </div>
        </div>

        {mobileMenu && (
          <div className="border-t bg-white px-4 py-3 lg:hidden">
            {nav.map((item) => (
              <button
                key={item}
                onClick={() => {
                  setTab(item);
                  setMobileMenu(false);
                  document.getElementById("dashboard")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="block w-full border-b border-[#f0efe9] py-3 text-left text-sm font-semibold"
              >
                {item}
              </button>
            ))}
            <div className="mt-3 grid grid-cols-2 gap-2 pt-2">
              <a
                href="/login"
                className="rounded-xl border border-[#dce6da] px-3 py-3 text-center text-sm font-bold text-[#42604b]"
              >
                Log in
              </a>
              <a
                href="/signup"
                className="rounded-xl bg-[#147b55] px-3 py-3 text-center text-sm font-bold text-white"
              >
                Create account
              </a>
            </div>
          </div>
        )}
      </header>

      <main id="home" className="mx-auto max-w-[1440px] px-4 pb-16 sm:px-8">
        <div
          className={`mt-4 flex flex-col gap-2.5 rounded-xl border px-3.5 py-2.5 text-[11px] font-semibold sm:mt-5 sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:text-xs ${
            liveDb
              ? "border-[#c4dfc1] bg-[#eef7ed] text-[#1f5c3a]"
              : "border-[#ead9b5] bg-[#fff7e6] text-[#785819]"
          }`}
        >
          <div className="flex items-start gap-2 sm:items-center">
            <Sparkles size={15} className="mt-0.5 shrink-0 sm:mt-0" />
            <span>
              {liveDb
                ? `NEON CONNECTED · Catalog loaded live from PostgreSQL${authRole ? ` · Signed in (${authRole})` : " · Seeded starter prices"}`
                : "DEMO MODE · Sample prices & estimates only (not live market feeds)."}
            </span>
          </div>
          <div className="flex w-full items-center gap-1 rounded-lg bg-white/85 p-1 sm:w-auto">
            {(["consumer", "vendor", "admin"] as Role[]).map((r) => (
              <button
                key={r}
                onClick={() => switchRole(r)}
                className={`flex-1 rounded-md px-2.5 py-1.5 text-[11px] font-extrabold capitalize transition sm:flex-none sm:py-1 ${
                  role === r ? "bg-[#147b55] text-white" : "text-[#52675a] hover:bg-[#eef3ea]"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {/* Landing Hero */}
        <section className="relative mt-5 overflow-hidden rounded-[28px] bg-[#eaf2e8] px-6 py-9 sm:px-10 lg:px-14 lg:py-12">
          <div className="relative z-10 max-w-[650px]">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#cbdcc8] bg-white/70 px-3 py-1.5 text-xs font-bold text-[#147b55]">
              <span className="h-2 w-2 rounded-full bg-[#e7a63c]" /> NIGERIA&apos;S SMART SHOPPING
              INTELLIGENCE
            </div>
            <h1 className="max-w-[620px] text-[34px] font-extrabold leading-[1.08] tracking-[-1.6px] text-[#1d392b] sm:text-[50px]">
              Know the price.
              <br />
              <span className="text-[#16835b]">Stretch every naira.</span>
            </h1>
            <p className="mt-4 max-w-[490px] text-sm leading-6 text-[#52675a] sm:text-base">
              Compare hyperlocal Abuja markets, optimize your full basket with transport costs, and
              search in English, Hausa, Yoruba, Igbo, or Pidgin.
            </p>
            <p className="mt-2 text-xs font-semibold text-[#62776a]">
              See Prices. Predict Changes. Make Better Decisions.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={() =>
                  document.getElementById("dashboard")?.scrollIntoView({ behavior: "smooth" })
                }
                className="flex items-center gap-2 rounded-xl bg-[#147b55] px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#0f6848]"
              >
                Explore prices <ArrowRight size={16} />
              </button>
              <button
                onClick={() => setShowForm(true)}
                className="rounded-xl border border-[#b6cbb8] bg-white/75 px-5 py-3 text-sm font-bold text-[#28513b] hover:bg-white"
              >
                Share a price
              </button>
              <a
                href="/signup"
                className="rounded-xl border border-[#b6cbb8] bg-white/75 px-5 py-3 text-sm font-bold text-[#28513b] hover:bg-white"
              >
                Register free
              </a>
            </div>
          </div>

          <div className="pointer-events-none absolute -right-8 bottom-[-80px] hidden h-[360px] w-[430px] items-center justify-center lg:flex">
            <div className="absolute h-[280px] w-[280px] rounded-full bg-[#d4e5cf]" />
            <div className="relative flex h-[225px] w-[300px] rotate-[-3deg] flex-col justify-between rounded-[35px] border-[10px] border-[#fffaf0] bg-[#d99a48] p-6 shadow-xl">
              <div className="flex justify-between">
                <span className="text-4xl">🥬</span>
                <span className="text-4xl">🍅</span>
                <span className="text-4xl">🧅</span>
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-[#fffaf0] px-4 py-3">
                <span className="text-sm font-extrabold text-[#36563d]">Optimized basket</span>
                <span className="rounded-full bg-[#e9f2e6] px-3 py-1 text-xs font-bold text-[#147b55]">
                  {money(bestBasketTotal)}
                </span>
              </div>
            </div>
            <div className="absolute right-4 top-4 rounded-2xl bg-white p-4 shadow-lg">
              <div className="flex items-center gap-2 text-xs font-bold text-[#6d7a70]">
                <MapPin size={13} className="text-[#147b55]" />{" "}
                {basketAnalysis.recommendSplit
                  ? "SPLIT ROUTE"
                  : basketAnalysis.bestSingle.market.toUpperCase()}
              </div>
              <div className="mt-1 text-lg font-extrabold text-[#147b55]">
                Save {money(basketSavings)}
              </div>
            </div>
            <div className="absolute bottom-8 left-0 rounded-full bg-[#fffaf0] px-4 py-3 text-2xl shadow-lg">
              🌾
            </div>
          </div>
          <div className="absolute -right-16 -top-24 h-64 w-64 rounded-full border-[32px] border-white/25" />
        </section>

        {/* Main Workspace */}
        <section id="dashboard" className="scroll-mt-24 pt-9">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-[1.3px] text-[#16835b]">
                <MapPin size={14} /> Starting from:
                <select
                  value={userLocation}
                  onChange={(e) => changeLocation(e.target.value)}
                  className="rounded-lg border border-[#d6e2d4] bg-white px-2 py-1 text-[11px] font-extrabold normal-case tracking-normal text-[#1d392b] outline-none"
                >
                  {USER_LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>
              <h2 className="mt-1 text-2xl font-extrabold tracking-[-.8px] sm:text-[30px]">
                {role === "consumer"
                  ? "Find affordable essentials"
                  : role === "vendor"
                    ? "Vendor business dashboard"
                    : "Admin operations & verification"}
              </h2>
              <p className="mt-1 text-sm text-[#748078]">
                {role === "consumer"
                  ? "Compare hyperlocal prices, optimize your basket with transport, and track alerts."
                  : role === "vendor"
                    ? "Manage your business profile, upload products, and update prices."
                    : "Verify community prices, monitor contributor trust scores, and manage markets."}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {role === "consumer" && (
                <button
                  onClick={() => setAlertForm(true)}
                  className="flex items-center gap-2 rounded-xl border border-[#e1e5dc] bg-white px-4 py-2.5 text-sm font-bold text-[#355342]"
                >
                  <Bell size={15} /> Set an alert
                </button>
              )}
              {role === "vendor" && (
                <button
                  onClick={() => setVendorForm(true)}
                  className="flex items-center gap-2 rounded-xl bg-[#147b55] px-4 py-2.5 text-sm font-bold text-white"
                >
                  <Plus size={16} /> Add listing
                </button>
              )}
              <button
                onClick={() => setShowForm(true)}
                className="flex items-center gap-2 rounded-xl bg-[#147b55] px-4 py-2.5 text-sm font-bold text-white"
              >
                <Plus size={16} /> Submit price
              </button>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat
              icon={<ShoppingBasket size={19} />}
              label="Optimized basket"
              value={money(bestBasketTotal)}
              foot={
                basketAnalysis.recommendSplit
                  ? "Split-market + transport"
                  : `${basketAnalysis.bestSingle.market}`
              }
              color="green"
            />
            <Stat
              icon={<ArrowDownRight size={20} />}
              label="Potential savings"
              value={money(basketSavings)}
              foot={`vs. ${basketAnalysis.worstSingle.market}`}
              color="gold"
            />
            <Stat
              icon={<Store size={19} />}
              label={role === "admin" ? "Pending reviews" : "Markets compared"}
              value={role === "admin" ? String(pendingCount) : "3"}
              foot={role === "admin" ? "Awaiting verification" : "Wuse · Garki · Nyanya"}
              color="peach"
            />
            <Stat
              icon={<TrendingUp size={19} />}
              label={role === "consumer" ? "Triggered alerts" : "Vendor listings"}
              value={
                role === "consumer"
                  ? `${triggeredAlerts.length} / ${alerts.length}`
                  : String(vendors.length)
              }
              foot={role === "consumer" ? "In-app sample alerts" : "Demo store items"}
              color="blue"
            />
          </div>

          <div className="mt-7 flex gap-1 overflow-x-auto border-b border-[#e5e6dc]">
            {nav.map((item) => (
              <button
                key={item}
                onClick={() => setTab(item)}
                className={`whitespace-nowrap border-b-2 px-4 py-3 text-sm font-bold transition ${
                  tab === item
                    ? "border-[#16835b] text-[#16835b]"
                    : "border-transparent text-[#849087] hover:text-[#35463a]"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          {/* Overview Tab */}
          {tab === "Overview" && role === "consumer" && (
            <div className="mt-6 grid gap-5 xl:grid-cols-[1.55fr_1fr]">
              <div className="rounded-[22px] border border-[#ebe9df] bg-white p-5 sm:p-6">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <h3 className="text-lg font-extrabold">Multilingual product search</h3>
                    <p className="mt-1 text-xs text-[#7d887f]">
                      Try English, Hausa (shinkafa, wake, albasa), Yoruba (iresi, ewa), Igbo
                      (osikapa), or Pidgin
                    </p>
                  </div>
                  <button
                    onClick={() => setTab("Compare prices")}
                    className="flex items-center gap-1 text-xs font-bold text-[#16835b]"
                  >
                    Full comparison <ArrowRight size={14} />
                  </button>
                </div>

                <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                  <div className="relative flex-1">
                    <Search
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-[#87928a]"
                    />
                    <input
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search rice, shinkafa, ewa, osikapa, red oil..."
                      className="h-11 w-full rounded-xl border border-[#e7e9e1] bg-[#fcfcf9] pl-10 pr-3 text-sm outline-none focus:border-[#16835b]"
                    />
                  </div>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="h-11 rounded-xl border border-[#e7e9e1] bg-[#fcfcf9] px-3 text-sm font-semibold outline-none"
                  >
                    <option>All items</option>
                    {categories.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {filteredWithMatches.slice(0, 6).map(({ product, q }) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      matchedLocal={q.matchedLocal}
                      onOpen={() => setDetailProduct(product)}
                      onAdd={() => updateBasket(product.name, (basket[product.name] ?? 0) + 1)}
                      quantity={basket[product.name] ?? 0}
                    />
                  ))}
                </div>
                {filteredWithMatches.length === 0 && (
                  <div className="py-8 text-center text-sm text-[#7d887f]">
                    No matching essentials. Try another English or local name.
                  </div>
                )}

                <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#f5f7ef] px-3 py-2.5 text-[11px] leading-4 text-[#657565]">
                  <AlertTriangle size={14} className="shrink-0 text-[#c58b2a]" />
                  Sample prices are illustrative and labeled with trust status (`Verified Price`,
                  `Community Reported`, or `Pending Verification`).
                </div>
              </div>

              <div className="space-y-5">
                <div className="rounded-[22px] bg-[#164e3a] p-5 text-white sm:p-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="text-xs font-bold uppercase tracking-[1px] text-[#b6d6bd]">
                        SHOPPING OPTIMIZER
                      </div>
                      <h3 className="mt-2 text-xl font-extrabold">Your basket + transport</h3>
                    </div>
                    <div className="grid h-10 w-10 place-items-center rounded-xl bg-white/10">
                      <ShoppingBasket size={19} />
                    </div>
                  </div>
                  <div className="mt-5 flex items-end justify-between">
                    <div>
                      <p className="text-xs text-[#c5d9c8]">
                        {basketAnalysis.recommendSplit
                          ? "Split-market total"
                          : basketAnalysis.bestSingle.market}
                      </p>
                      <p className="mt-1 text-3xl font-extrabold tracking-tight">
                        {money(bestBasketTotal)}
                      </p>
                    </div>
                    <button
                      onClick={() => setTab("My basket")}
                      className="rounded-lg bg-white px-3 py-2 text-xs font-bold text-[#164e3a]"
                    >
                      Optimize
                    </button>
                  </div>
                  <div className="mt-4 h-px bg-white/20" />
                  <div className="mt-3 flex justify-between text-xs text-[#d6e4d6]">
                    <span>{Object.keys(basket).length} items in basket</span>
                    <span>Budget {money(budget)}</span>
                  </div>
                  <div className="mt-3 h-1.5 rounded-full bg-white/20">
                    <div
                      className={`h-full rounded-full ${
                        bestBasketTotal > budget ? "bg-[#e9a044]" : "bg-[#9ed39e]"
                      }`}
                      style={{
                        width: `${Math.min(100, (bestBasketTotal / Math.max(1, budget)) * 100)}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="rounded-[22px] border border-[#ebe9df] bg-white p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-extrabold">In-app price alerts</h3>
                    <button
                      onClick={() => setTab("Price alerts")}
                      className="text-xs font-bold text-[#16835b]"
                    >
                      Manage
                    </button>
                  </div>
                  <div className="mt-3 space-y-2.5">
                    {alerts.slice(0, 3).map((a) => {
                      const p = products.find((x) => x.name === a.name);
                      const best = p ? cheapestPrice(p) : null;
                      const hit = best ? best.price <= a.target : false;
                      return (
                        <div
                          key={a.id}
                          className={`flex items-center justify-between rounded-xl border p-3 text-xs ${
                            hit
                              ? "border-[#b5d6b0] bg-[#eef7ec]"
                              : "border-[#eceee6] bg-[#fcfcf9]"
                          }`}
                        >
                          <div>
                            <div className="font-extrabold">{a.name}</div>
                            <div className="text-[#7d887f]">Target ≤ {money(a.target)}</div>
                          </div>
                          <span
                            className={`rounded-full px-2 py-1 text-[10px] font-extrabold ${
                              hit
                                ? "bg-[#147b55] text-white"
                                : "bg-[#f1f2ec] text-[#6d7a70]"
                            }`}
                          >
                            {hit ? "TARGET HIT" : "WATCHING"}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === "Overview" && role === "vendor" && (
            <VendorListingsPanel
              vendors={vendors}
              onOpenAdd={() => setVendorForm(true)}
              onUpdatePrice={updateVendorPrice}
              onDeleteListing={deleteVendorListing}
            />
          )}

          {tab === "Overview" && role === "admin" && (
            <AdminSubmissionsPanel submissions={submissions} onReview={reviewSubmission} />
          )}

          {/* Compare prices */}
          {tab === "Compare prices" && (
            <section className="mt-6 rounded-[22px] border border-[#ebe9df] bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-extrabold">Hyperlocal price comparison</h3>
                  <p className="mt-1 text-sm text-[#7d887f]">
                    Cheapest price highlighted, with verification status & Price Intelligence rating
                  </p>
                </div>
                <div className="relative w-full sm:w-64">
                  <Search
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#87928a]"
                  />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="English or local name..."
                    className="h-10 w-full rounded-xl border border-[#e7e9e1] pl-9 pr-3 text-sm outline-none focus:border-[#16835b]"
                  />
                </div>
              </div>
              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[840px] text-left">
                  <thead>
                    <tr className="border-b border-[#e9ebe4] text-[11px] uppercase tracking-wider text-[#869087]">
                      <th className="pb-3 pl-2">Product / unit</th>
                      <th className="pb-3">Wuse Market</th>
                      <th className="pb-3">Garki Model</th>
                      <th className="pb-3">Nyanya Market</th>
                      <th className="pb-3">Intelligence</th>
                      <th className="pb-3">Save</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredWithMatches.map(({ product: p }) => {
                      const intel = getPriceIntelligence(p);
                      return (
                        <tr
                          key={p.id}
                          onClick={() => setDetailProduct(p)}
                          className="cursor-pointer border-b border-[#f1f1ec] transition hover:bg-[#f6f7f5]"
                        >
                          <td className="py-4 pl-2">
                            <span className="mr-2 text-lg">{p.icon}</span>
                            <span className="text-sm font-extrabold">{p.name}</span>
                            <div className="ml-8 text-[11px] text-[#879189]">per {p.unit}</div>
                          </td>
                          {p.prices.map((price) => {
                            const isBest = price.market === intel.best.market;
                            return (
                              <td key={price.market} className="py-4 text-sm font-bold">
                                <span className={isBest ? "text-[#147b55]" : ""}>
                                  {money(price.price)}
                                </span>
                                <div className="mt-0.5 text-[10px] font-normal text-[#879189]">
                                  {price.status}
                                </div>
                              </td>
                            );
                          })}
                          <td className="py-4">
                            <span className="rounded-lg bg-[#eaf5e9] px-2.5 py-1 text-[10px] font-extrabold text-[#147b55]">
                              {intel.rating}
                            </span>
                            <div className="mt-1 text-[10px] text-[#829083]">
                              {Math.abs(intel.diffPct)}% {intel.diffPct <= 0 ? "below" : "above"} avg
                            </div>
                          </td>
                          <td className="py-4 text-xs font-extrabold text-[#94671d]">
                            {money(intel.savings)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="mt-4 rounded-xl bg-[#f5f7ef] p-3 text-xs leading-5 text-[#667364]">
                Potential savings = highest minus lowest displayed sample price for each unit.
                Demonstration data only.
              </div>
            </section>
          )}

          {/* Smart Shopping Basket */}
          {tab === "My basket" && (
            <ConsumerBasket
              basket={basket}
              products={products}
              markets={markets}
              userLocation={userLocation}
              budget={budget}
              setBudget={updateBudget}
              updateBasket={updateBasket}
              onAddMore={() => setTab("Compare prices")}
            />
          )}

          {/* Price Alerts */}
          {tab === "Price alerts" && (
            <section className="mt-6 rounded-[22px] border border-[#ebe9df] bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-extrabold">Smart price alerts</h3>
                  <p className="mt-1 text-sm text-[#7d887f]">
                    In-app reminders checked against sample prices. Push, email, and WhatsApp
                    channels are planned.
                  </p>
                </div>
                <button
                  onClick={() => setAlertForm(true)}
                  className="flex items-center gap-2 rounded-xl bg-[#147b55] px-4 py-2.5 text-sm font-bold text-white"
                >
                  <Plus size={15} /> New alert
                </button>
              </div>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {alerts.map((a) => {
                  const p = products.find((x) => x.name === a.name);
                  const best = p ? cheapestPrice(p) : null;
                  const triggered = best ? best.price <= a.target : false;
                  return (
                    <div
                      key={a.id}
                      className={`flex items-center gap-3 rounded-xl border p-4 ${
                        triggered ? "border-[#a8d1a2] bg-[#f1f9ef]" : "border-[#e9ebe4] bg-white"
                      }`}
                    >
                      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#eff5ed] text-lg">
                        {p?.icon ?? "🔔"}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-extrabold">{a.name}</span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[9px] font-extrabold ${
                              triggered
                                ? "bg-[#147b55] text-white"
                                : "bg-[#f2f1ec] text-[#767e75]"
                            }`}
                          >
                            {triggered ? "TARGET HIT" : "WATCHING"}
                          </span>
                        </div>
                        <div className="mt-1 text-xs text-[#829083]">
                          Target ≤ {money(a.target)} · {a.location} · {a.channel}
                          {best && ` · Best: ${money(best.price)}`}
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          const next = alerts.filter((x) => x.id !== a.id);
                          setAlerts(next);
                          saveLocal("pl-alerts", next);
                        }}
                        aria-label="Remove alert"
                        className="text-[#909890] hover:text-red-500"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  );
                })}
                {alerts.length === 0 && (
                  <p className="py-8 text-sm text-[#839087]">
                    No alerts set yet. Create one to track a target price.
                  </p>
                )}
              </div>
            </section>
          )}

          {/* Recharts Insights */}
          {(tab === "Insights" || tab === "Market insights" || tab === "Reports") && (
            <MarketInsights products={products} />
          )}

          {/* Vendor tabs */}
          {tab === "My listings" && (
            <VendorListingsPanel
              vendors={vendors}
              onOpenAdd={() => setVendorForm(true)}
              onUpdatePrice={updateVendorPrice}
              onDeleteListing={deleteVendorListing}
            />
          )}
          {tab === "Business profile" && (
            <VendorProfilePanel profile={vendorProfile} onSave={saveVendorProfile} />
          )}

          {/* Admin tabs */}
          {tab === "Submissions" && (
            <AdminSubmissionsPanel submissions={submissions} onReview={reviewSubmission} />
          )}
          {tab === "Users & vendors" && (
            <AdminUsersPanel
              vendors={vendors.length}
              submissions={submissions.length}
              categories={categories}
              onAddCategory={addCategory}
              onRemoveCategory={removeCategory}
            />
          )}
          {tab === "Market data" && (
            <AdminMarketsPanel markets={markets} onAddMarket={addMarket} />
          )}
        </section>

        {/* Impact Dashboard & Growth Roadmap */}
        <section id="impact" className="mt-9 scroll-mt-24 rounded-[24px] bg-[#eaf2e8] p-5 sm:p-7">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-[1.3px] text-[#16835b]">
                THE NAIJAPRICE IMPACT
              </span>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight">
                Better information. Stronger communities.
              </h2>
              <p className="mt-1 text-xs text-[#758279]">
                Illustrative MVP targets · not live platform metrics
              </p>
            </div>
            <span className="rounded-lg bg-white px-3 py-1.5 text-[10px] font-extrabold text-[#8c6727]">
              DEMO FIGURES
            </span>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
            {[
              ["Registered users", "1,240", <Users key="u" size={17} />],
              ["Active vendors", String(86 + vendors.length), <Store key="s" size={17} />],
              [
                "Verified prices",
                String(342 + submissions.filter((s) => s.status === "Approved").length),
                <ShieldCheck key="sh" size={17} />,
              ],
              [
                "Pilot markets",
                String(markets.filter((m) => m.status === "Pilot").length),
                <MapPin key="m" size={17} />,
              ],
              ["Products monitored", String(products.length), <Package key="p" size={17} />],
              ["Est. household savings", "₦2.8m", <CircleDollarSign key="c" size={17} />],
            ].map(([label, value, icon]) => (
              <div
                key={String(label)}
                className="rounded-xl border border-[#dce8d9] bg-white/85 p-3.5"
              >
                <div className="text-[#16835b]">{icon}</div>
                <div className="mt-2 text-xl font-extrabold">{value}</div>
                <div className="mt-1 text-[10px] font-semibold text-[#738076]">{label}</div>
              </div>
            ))}
          </div>

          <div className="mt-5 border-t border-[#d5e1d3] pt-4">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#536b57]">
              Growth roadmap
            </h3>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {[
                ["01 · Pilot", "Wuse, Garki & Nyanya", "Selected Abuja markets"],
                ["02 · Expansion", "Lagos, Kano & Kaduna", "Scale vendor & market partnerships"],
                ["03 · Nationwide", "Across Nigeria", "More cities, deeper price intelligence"],
              ].map(([step, title, desc]) => (
                <div key={step} className="flex gap-3 rounded-xl bg-white/65 p-3">
                  <div className="text-[10px] font-extrabold text-[#16835b]">{step}</div>
                  <div>
                    <div className="text-xs font-extrabold">{title}</div>
                    <div className="mt-1 text-[10px] text-[#7c897e]">{desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Business Model */}
        <section id="plans" className="mt-9 scroll-mt-24">
          <div className="text-center">
            <div className="text-xs font-extrabold uppercase tracking-[1.3px] text-[#16835b]">
              BUSINESS MODEL
            </div>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight">
              Free for households. Sustainable for growth.
            </h2>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {[
              [
                "For households",
                "Free",
                "Compare everyday essentials, optimize baskets, and track in-app price alerts. Optional premium tier planned.",
                "Free core access",
              ],
              [
                "For vendors",
                "Vendor subscriptions",
                "Business profiles, product uploads, price updates, and local market insights. Separate from organic price rankings.",
                "Paid plans planned",
              ],
              [
                "For institutions",
                "Research reports",
                "Aggregated price indices and commodity research reports for businesses, NGOs, and policy teams.",
                "Reports planned",
              ],
            ].map(([title, price, desc, note], i) => (
              <div
                key={title}
                className={`rounded-[20px] border p-5 ${
                  i === 1 ? "border-[#147b55] bg-[#eff6ec]" : "border-[#ebe9df] bg-white"
                }`}
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-extrabold">{title}</h3>
                  {i === 1 && (
                    <span className="rounded-full bg-[#d8ebd5] px-2 py-1 text-[9px] font-extrabold text-[#147b55]">
                      FOR BUSINESS
                    </span>
                  )}
                </div>
                <div className="mt-3 text-xl font-extrabold text-[#147b55]">{price}</div>
                <p className="mt-2 min-h-12 text-xs leading-5 text-[#758078]">{desc}</p>
                <div className="mt-4 flex items-center gap-2 border-t border-[#ebece4] pt-3 text-[10px] font-bold text-[#778479]">
                  <Check size={13} className="text-[#16835b]" />
                  {note}
                </div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-center text-[10px] text-[#858d85]">
            Payments, subscriptions, OpenAI API, and external notifications are not connected in
            this MVP demo.
          </p>
        </section>
      </main>

      <footer className="border-t border-[#e8e6dc] bg-[#fffefa]">
        <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-3 px-4 py-6 text-xs text-[#778279] sm:flex-row sm:items-center sm:px-8">
          <div className="font-extrabold text-[#164e3a]">
            Naija<span className="text-[#16835b]">Price</span>
            <span className="ml-3 block font-normal text-[#889189] sm:inline">
              Compare. Shop. Save.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <CircleHelp size={14} /> Sample data clearly labeled · Not live financial or market
            advice
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 border-t border-[#e5e6dc] bg-[#fffefa]/95 py-2 backdrop-blur sm:hidden">
        {[
          { label: "Home", icon: <Home size={18} />, target: "Overview" },
          { label: "Explore", icon: <Compass size={18} />, target: "Insights" },
          { label: "Compare", icon: <Scale size={18} />, target: "Compare prices" },
          { label: "Basket", icon: <ShoppingBasket size={18} />, target: "My basket" },
          { label: "Alerts", icon: <Bell size={18} />, target: "Price alerts" },
        ].map((item) => (
          <button
            key={item.label}
            onClick={() => jumpToConsumerTab(item.target)}
            className={`flex flex-col items-center gap-0.5 text-[10px] font-bold ${
              role === "consumer" && tab === item.target ? "text-[#147b55]" : "text-[#7a867d]"
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Floating AI Shopping Assistant */}
      <AiShoppingAssistant
        products={products}
        userLocation={userLocation}
        onAddToBasket={(name) => updateBasket(name, (basket[name] ?? 0) + 1)}
      />

      {detailProduct && (
        <ProductDetailModal
          product={detailProduct}
          onClose={() => setDetailProduct(null)}
          onAddToBasket={(name) => {
            updateBasket(name, (basket[name] ?? 0) + 1);
            toast.success(`Added ${name} to basket`);
          }}
          onSetAlert={(name) => {
            setDetailProduct(null);
            setAlertName(name);
            setAlertForm(true);
          }}
        />
      )}

      {showForm && (
        <SubmissionModal
          close={() => setShowForm(false)}
          formName={formName}
          setFormName={setFormName}
          formMarket={formMarket}
          setFormMarket={setFormMarket}
          formPrice={formPrice}
          setFormPrice={setFormPrice}
          formUnit={formUnit}
          setFormUnit={setFormUnit}
          formDate={formDate}
          setFormDate={setFormDate}
          photoName={photoName}
          setPhotoName={setPhotoName}
          onSubmit={addSubmission}
        />
      )}

      {alertForm && (
        <AlertModal
          close={() => setAlertForm(false)}
          products={products}
          alertName={alertName}
          setAlertName={setAlertName}
          alertTarget={alertTarget}
          setAlertTarget={setAlertTarget}
          onSubmit={addAlert}
        />
      )}

      {vendorForm && (
        <VendorListingModal
          close={() => setVendorForm(false)}
          vendorName={vendorName}
          setVendorName={setVendorName}
          vendorProduct={vendorProduct}
          setVendorProduct={setVendorProduct}
          vendorMarket={vendorMarket}
          setVendorMarket={setVendorMarket}
          vendorUnit={vendorUnit}
          setVendorUnit={setVendorUnit}
          vendorPrice={vendorPrice}
          setVendorPrice={setVendorPrice}
          onSubmit={addVendorListing}
        />
      )}
    </div>
  );
}

function Stat({
  icon,
  label,
  value,
  foot,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  foot: string;
  color: string;
}) {
  const colors: Record<string, string> = {
    green: "bg-[#e6f2e6] text-[#147b55]",
    gold: "bg-[#fff2d9] text-[#b47c20]",
    peach: "bg-[#fbe9df] text-[#b66c43]",
    blue: "bg-[#e8eff2] text-[#49768a]",
  };
  return (
    <div className="rounded-[18px] border border-[#ebe9df] bg-white p-4 sm:p-5">
      <div className="flex items-start justify-between">
        <span className="text-[11px] font-semibold leading-4 text-[#7d887f]">{label}</span>
        <span className={`grid h-8 w-8 place-items-center rounded-xl ${colors[color]}`}>
          {icon}
        </span>
      </div>
      <div className="mt-2 text-xl font-extrabold tracking-tight sm:text-2xl">{value}</div>
      <div className="mt-1 text-[10px] text-[#8a938b]">{foot}</div>
    </div>
  );
}

function ProductCard({
  product,
  matchedLocal,
  onOpen,
  onAdd,
  quantity,
}: {
  product: Product;
  matchedLocal?: string;
  onOpen: () => void;
  onAdd: () => void;
  quantity: number;
}) {
  const intel = getPriceIntelligence(product);
  const conf = getPriceConfidence(intel.best);
  const isUp = intel.best.change > 0;
  return (
    <article
      onClick={onOpen}
      className="cursor-pointer rounded-2xl border border-[#e6e9e4] bg-[#fcfcfa] p-4 transition hover:border-[#147b55] hover:bg-white hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#eef2ec] text-2xl">
            {product.icon}
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-extrabold text-[#164e3a]">{product.name}</div>
            <div className="text-[11px] text-[#66736a]">per {product.unit}</div>
          </div>
        </div>
        <span
          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
            isUp ? "bg-[#fdecea] text-[#c0392b]" : "bg-[#eaf5e9] text-[#147b55]"
          }`}
        >
          {isUp ? "+" : ""}
          {intel.best.change}%
        </span>
      </div>

      <div className="mt-3 flex items-end justify-between gap-2">
        <div>
          <div className="text-lg font-extrabold text-[#164e3a]">{money(intel.best.price)}</div>
          <div className="text-[11px] font-semibold text-[#147b55]">{intel.best.market}</div>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onAdd();
          }}
          className="rounded-xl bg-[#147b55] px-3 py-2 text-[11px] font-bold text-white hover:bg-[#0f6848]"
        >
          {quantity ? `+ Add (${quantity})` : "+ Add"}
        </button>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-1.5 border-t border-[#eceee8] pt-2.5 text-[10px] text-[#66736a]">
        <span className="inline-flex items-center gap-1 font-semibold">
          <ShieldCheck size={12} className="text-[#147b55]" /> {intel.best.status}
        </span>
        <span>
          {intel.best.lastUpdated} · <b>{conf}</b>
        </span>
      </div>
      {matchedLocal && (
        <div className="mt-1.5 text-[10px] font-bold text-[#147b55]">Matched {matchedLocal}</div>
      )}
    </article>
  );
}
