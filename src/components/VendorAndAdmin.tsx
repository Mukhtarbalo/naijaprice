import { useState } from "react";
import {
  AlertTriangle,
  Award,
  BadgeCheck,
  Camera,
  Check,
  Database,
  MapPin,
  Pencil,
  Plus,
  ShieldCheck,
  Star,
  Store,
  Tag,
  Trash2,
  Users,
} from "lucide-react";
import {
  money,
  PILOT_MARKET_NAMES,
  SAMPLE_CONTRIBUTORS,
  type MarketDirectoryItem,
  type PriceSubmission,
  type SubmissionStatus,
  type VendorListing,
  type VendorProfile,
} from "@/data/priceLensData";

export function VendorListingsPanel({
  vendors,
  onOpenAdd,
  onUpdatePrice,
  onDeleteListing,
}: {
  vendors: VendorListing[];
  onOpenAdd: () => void;
  onUpdatePrice: (id: string, price: number) => void;
  onDeleteListing: (id: string) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPrice, setEditPrice] = useState("");

  const saveEdit = (id: string) => {
    const parsed = Number(editPrice);
    if (!Number.isFinite(parsed) || parsed < 1) return;
    onUpdatePrice(id, parsed);
    setEditingId(null);
    setEditPrice("");
  };

  return (
    <section className="mt-6 rounded-[22px] border border-[#ebe9df] bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-extrabold">Your product listings</h3>
          <p className="mt-1 text-sm text-[#7d887f]">
            Upload products, update prices, and manage your store catalogue. Paid vendor placements
            stay separate from organic price rankings.
          </p>
        </div>
        <button
          onClick={onOpenAdd}
          className="flex h-fit items-center gap-2 rounded-xl bg-[#147b55] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#0f6848]"
        >
          <Plus size={15} /> Add listing
        </button>
      </div>

      <div className="mt-4 divide-y divide-[#efefe9]">
        {vendors.map((v) => (
          <div key={v.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
            <div className="min-w-0 flex-1">
              <div className="text-sm font-extrabold">{v.product}</div>
              <div className="mt-1 text-xs text-[#839087]">
                {v.businessName} · {v.market} · per {v.unit} · updated {v.updatedAt}
              </div>
            </div>

            {editingId === v.id ? (
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  value={editPrice}
                  onChange={(e) => setEditPrice(e.target.value)}
                  className="h-9 w-28 rounded-lg border border-[#dce6da] px-2.5 text-sm font-bold outline-none focus:border-[#16835b]"
                  placeholder="New price"
                />
                <button
                  onClick={() => saveEdit(v.id)}
                  className="rounded-lg bg-[#147b55] p-2 text-white"
                  aria-label="Save new price"
                >
                  <Check size={14} />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <span className="text-sm font-extrabold text-[#147b55]">{money(v.price)}</span>
                <button
                  onClick={() => {
                    setEditingId(v.id);
                    setEditPrice(String(v.price));
                  }}
                  className="rounded-lg border border-[#e7e9e1] p-2 text-[#52675a] hover:bg-[#f4f5ed]"
                  aria-label={`Edit price for ${v.product}`}
                >
                  <Pencil size={14} />
                </button>
                <button
                  onClick={() => onDeleteListing(v.id)}
                  className="rounded-lg border border-[#f1ded8] p-2 text-[#a34b3d] hover:bg-[#fff0ec]"
                  aria-label={`Delete ${v.product}`}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            )}
          </div>
        ))}
        {vendors.length === 0 && (
          <p className="py-10 text-center text-sm text-[#839087]">
            No vendor listings yet. Click <b>Add listing</b> to create your first product.
          </p>
        )}
      </div>
    </section>
  );
}

export function VendorProfilePanel({
  profile,
  onSave,
}: {
  profile: VendorProfile;
  onSave: (next: VendorProfile) => void;
}) {
  const [draft, setDraft] = useState<VendorProfile>(profile);

  return (
    <section className="mt-6 rounded-[22px] border border-[#ebe9df] bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#eaf4e9] text-[#147b55]">
            <Store size={22} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-lg font-extrabold">Business profile</h3>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#eaf5e9] px-2.5 py-0.5 text-[10px] font-extrabold text-[#147b55]">
                <BadgeCheck size={12} /> {profile.verified ? "VERIFIED DEMO" : "PENDING"}
              </span>
            </div>
            <p className="mt-1 text-sm text-[#7d887f]">
              Manage your store profile, market location, and customer contact details.
            </p>
          </div>
        </div>
        <div className="inline-flex items-center gap-1 rounded-xl bg-[#fff7e6] px-3 py-1.5 text-xs font-extrabold text-[#94671d]">
          <Star size={14} className="fill-[#e6a43b] text-[#e6a43b]" /> {profile.rating.toFixed(1)}{" "}
          (sample rating)
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-bold text-[#52675a]">Business name</label>
          <input
            value={draft.businessName}
            onChange={(e) => setDraft({ ...draft, businessName: e.target.value })}
            placeholder="e.g. Amina Foodstuffs & Grains"
            className="h-11 w-full rounded-xl border border-[#e7e9e1] bg-[#fcfcf9] px-3 text-sm outline-none focus:border-[#16835b]"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-[#52675a]">Primary market</label>
          <select
            value={draft.market}
            onChange={(e) => setDraft({ ...draft, market: e.target.value })}
            className="h-11 w-full rounded-xl border border-[#e7e9e1] bg-[#fcfcf9] px-3 text-sm font-semibold outline-none focus:border-[#16835b]"
          >
            {PILOT_MARKET_NAMES.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-[#52675a]">Product specialty</label>
          <input
            value={draft.specialty}
            onChange={(e) => setDraft({ ...draft, specialty: e.target.value })}
            placeholder="e.g. Grains, oils, and dry goods"
            className="h-11 w-full rounded-xl border border-[#e7e9e1] bg-[#fcfcf9] px-3 text-sm outline-none focus:border-[#16835b]"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-[#52675a]">Contact phone</label>
          <input
            value={draft.phone}
            onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
            placeholder="e.g. 0803 000 0000"
            className="h-11 w-full rounded-xl border border-[#e7e9e1] bg-[#fcfcf9] px-3 text-sm outline-none focus:border-[#16835b]"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-bold text-[#52675a]">Short description</label>
          <textarea
            value={draft.description}
            onChange={(e) => setDraft({ ...draft, description: e.target.value })}
            rows={3}
            placeholder="Tell shoppers what you sell and your stall section..."
            className="w-full rounded-xl border border-[#e7e9e1] bg-[#fcfcf9] p-3 text-sm outline-none focus:border-[#16835b]"
          />
        </div>
      </div>

      <button
        onClick={() => onSave(draft)}
        className="mt-5 rounded-xl bg-[#147b55] px-5 py-3 text-sm font-bold text-white hover:bg-[#0f6848]"
      >
        Save business profile
      </button>
    </section>
  );
}

export function AdminSubmissionsPanel({
  submissions,
  onReview,
}: {
  submissions: PriceSubmission[];
  onReview: (id: string, status: SubmissionStatus) => void;
}) {
  const [filter, setFilter] = useState<"All" | SubmissionStatus>("All");
  const visible =
    filter === "All" ? submissions : submissions.filter((s) => s.status === filter);

  return (
    <section className="mt-6 rounded-[22px] border border-[#ebe9df] bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-extrabold">Community price verification queue</h3>
          <p className="mt-1 text-sm text-[#7d887f]">
            Review contributor trust scores, observed dates, and units before publishing verified
            prices.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(["All", "Pending review", "Approved", "Flagged", "Rejected"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                filter === f
                  ? "bg-[#147b55] text-white"
                  : "border border-[#e4e7df] bg-[#fcfcf9] text-[#5c6f62] hover:bg-[#f0f4ed]"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 divide-y divide-[#efefe9]">
        {visible.map((s) => (
          <div key={s.id} className="flex flex-wrap items-center gap-3 py-4">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-sm font-extrabold">
                <span>{s.name}</span>
                <span className="text-[#147b55]">{money(s.price)}</span>
                <span className="text-xs font-medium text-[#7d887f]">/ {s.unit}</span>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#839087]">
                <span>{s.market}</span>
                <span>Observed: {s.date}</span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#3f5c49]">
                  <Award size={12} className="text-[#e6a43b]" /> {s.contributor} · Trust{" "}
                  {s.trustScore}%
                </span>
                {s.photoName && (
                  <span className="inline-flex items-center gap-1 text-[#147b55]">
                    <Camera size={12} /> {s.photoName}
                  </span>
                )}
              </div>
            </div>

            <span
              className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                s.status === "Approved"
                  ? "bg-[#eaf5e9] text-[#147b55]"
                  : s.status === "Flagged"
                    ? "bg-[#fff1db] text-[#94671d]"
                    : s.status === "Rejected"
                      ? "bg-[#fff0ec] text-[#a34b3d]"
                      : "bg-[#f2f1ec] text-[#767e75]"
              }`}
            >
              {s.status}
            </span>

            <div className="flex flex-wrap gap-2">
              {s.status !== "Approved" && (
                <button
                  onClick={() => onReview(s.id, "Approved")}
                  className="rounded-lg bg-[#147b55] px-3 py-1.5 text-xs font-bold text-white"
                >
                  Approve
                </button>
              )}
              {s.status !== "Flagged" && (
                <button
                  onClick={() => onReview(s.id, "Flagged")}
                  className="rounded-lg border border-[#e6d6b8] px-3 py-1.5 text-xs font-bold text-[#8b6324]"
                >
                  Flag
                </button>
              )}
              {s.status !== "Rejected" && (
                <button
                  onClick={() => onReview(s.id, "Rejected")}
                  className="rounded-lg border border-[#efd9d3] px-3 py-1.5 text-xs font-bold text-[#a34b3d]"
                >
                  Reject
                </button>
              )}
            </div>
          </div>
        ))}
        {visible.length === 0 && (
          <p className="py-8 text-center text-sm text-[#839087]">
            No submissions match the selected filter.
          </p>
        )}
      </div>
    </section>
  );
}

export function AdminUsersPanel({
  vendors,
  submissions,
  categories,
  onAddCategory,
  onRemoveCategory,
}: {
  vendors: number;
  submissions: number;
  categories: string[];
  onAddCategory: (cat: string) => void;
  onRemoveCategory: (cat: string) => void;
}) {
  const [newCategory, setNewCategory] = useState("");

  const submitCategory = () => {
    const trimmed = newCategory.trim();
    if (!trimmed) return;
    onAddCategory(trimmed);
    setNewCategory("");
  };

  return (
    <div className="mt-6 space-y-5">
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="rounded-[20px] border border-[#ebe9df] bg-white p-5">
          <Users className="text-[#16835b]" />
          <div className="mt-4 text-2xl font-extrabold">1,240</div>
          <div className="mt-1 text-xs text-[#7d887f]">Sample consumer accounts</div>
        </div>
        <div className="rounded-[20px] border border-[#ebe9df] bg-white p-5">
          <Store className="text-[#16835b]" />
          <div className="mt-4 text-2xl font-extrabold">{86 + vendors}</div>
          <div className="mt-1 text-xs text-[#7d887f]">
            Illustrative vendors · {vendors} local listings
          </div>
        </div>
        <div className="rounded-[20px] border border-[#ebe9df] bg-white p-5">
          <ShieldCheck className="text-[#16835b]" />
          <div className="mt-4 text-2xl font-extrabold">{submissions}</div>
          <div className="mt-1 text-xs text-[#7d887f]">Local demo submissions</div>
        </div>
        <div className="rounded-[20px] border border-[#ead9b5] bg-[#fffaf0] p-5">
          <Database className="text-[#94671d]" />
          <div className="mt-4 text-lg font-extrabold text-[#785819]">Neon ready</div>
          <div className="mt-1 text-xs text-[#8b6d31]">Add `DATABASE_URL` to connect live</div>
        </div>
      </div>

      <section className="rounded-[22px] border border-[#ebe9df] bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 text-base font-extrabold">
              <Award size={17} className="text-[#e6a43b]" /> Contributor reputation leaderboard
            </h3>
            <p className="mt-1 text-xs text-[#7d887f]">
              Rewards accurate market reporters with higher trust scores and verified badges (sample
              data).
            </p>
          </div>
          <span className="rounded-full bg-[#fff5df] px-2.5 py-1 text-[10px] font-extrabold text-[#94671d]">
            DEMO SCORES
          </span>
        </div>
        <div className="mt-4 divide-y divide-[#efefe9]">
          {SAMPLE_CONTRIBUTORS.map((c) => (
            <div key={c.name} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-extrabold text-[#164e3a]">{c.name}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[9px] font-extrabold ${
                      c.badge === "Verified Contributor"
                        ? "bg-[#147b55] text-white"
                        : c.badge === "Trusted Contributor"
                          ? "bg-[#eaf5e9] text-[#147b55]"
                          : "bg-[#f2f1ec] text-[#6d7a70]"
                    }`}
                  >
                    {c.badge}
                  </span>
                </div>
                <div className="mt-0.5 text-[11px] text-[#7d887f]">
                  {c.primaryMarket} · {c.verifiedSubmissions} verified reports
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-extrabold text-[#164e3a]">{c.reputation}/100</div>
                <div className="mt-1 h-1.5 w-24 overflow-hidden rounded-full bg-[#eceee6]">
                  <div
                    className="h-full rounded-full bg-[#147b55]"
                    style={{ width: `${c.reputation}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-[22px] border border-[#ebe9df] bg-white p-5 sm:p-6">
        <h3 className="flex items-center gap-2 text-base font-extrabold">
          <Tag size={16} className="text-[#16835b]" /> Manage product categories
        </h3>
        <div className="mt-4 flex flex-wrap gap-2">
          {categories.map((cat) => (
            <span
              key={cat}
              className="inline-flex items-center gap-2 rounded-full border border-[#dce6da] bg-[#f4f8f1] px-3 py-1.5 text-xs font-bold text-[#2b4d38]"
            >
              {cat}
              <button
                onClick={() => onRemoveCategory(cat)}
                className="text-[#7c8c80] hover:text-red-600"
                aria-label={`Remove ${cat}`}
              >
                ×
              </button>
            </span>
          ))}
        </div>
        <div className="mt-4 flex max-w-sm gap-2">
          <input
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            placeholder="New category (e.g. Spices)"
            className="h-10 flex-1 rounded-xl border border-[#e7e9e1] px-3 text-sm outline-none focus:border-[#16835b]"
          />
          <button
            onClick={submitCategory}
            className="rounded-xl bg-[#147b55] px-4 text-xs font-bold text-white"
          >
            Add
          </button>
        </div>
      </section>

      <div className="rounded-[20px] border border-[#ebe9df] bg-white p-5">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 shrink-0 text-[#bd8c39]" size={18} />
          <div>
            <div className="text-sm font-extrabold">Admin role preview & security</div>
            <p className="mt-1 text-xs leading-5 text-[#7d887f]">
              Changes in this preview persist in your browser only. Real server-side RBAC is
              enforced in <code>server/middleware/auth.ts</code> and{" "}
              <code>server/utils/authorization.ts</code> once <code>DATABASE_URL</code> and{" "}
              <code>NEON_AUTH_BASE_URL</code> are configured.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminMarketsPanel({
  markets,
  onAddMarket,
}: {
  markets: MarketDirectoryItem[];
  onAddMarket: (market: MarketDirectoryItem) => void;
}) {
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [area, setArea] = useState("");

  const add = () => {
    if (!name.trim() || !city.trim() || !state.trim()) return;
    onAddMarket({
      id: `${city.toLowerCase()}-${Date.now()}`,
      name: name.trim(),
      city: city.trim(),
      state: state.trim(),
      area: area.trim() || city.trim(),
      status: "Planned",
      transportFrom: {},
    });
    setName("");
    setCity("");
    setState("");
    setArea("");
  };

  const grouped = markets.reduce<Record<string, MarketDirectoryItem[]>>((acc, m) => {
    (acc[m.city] ??= []).push(m);
    return acc;
  }, {});

  return (
    <section className="mt-6 rounded-[22px] border border-[#ebe9df] bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="text-lg font-extrabold">Market directory & coverage</h3>
          <p className="mt-1 text-sm text-[#7d887f]">
            Physical market directory · live values appear only after source verification
          </p>
        </div>
        <span className="rounded-lg bg-[#fff5df] px-2.5 py-1.5 text-[10px] font-extrabold text-[#94671d]">
          DEMO DIRECTORY
        </span>
      </div>

      <div className="mt-5 grid gap-3 rounded-xl border border-[#e9ebe4] bg-[#fcfcf9] p-4 sm:grid-cols-5">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Market name"
          className="h-10 rounded-lg border border-[#e2e6dc] bg-white px-3 text-xs outline-none focus:border-[#16835b]"
        />
        <input
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="City"
          className="h-10 rounded-lg border border-[#e2e6dc] bg-white px-3 text-xs outline-none focus:border-[#16835b]"
        />
        <input
          value={state}
          onChange={(e) => setState(e.target.value)}
          placeholder="State"
          className="h-10 rounded-lg border border-[#e2e6dc] bg-white px-3 text-xs outline-none focus:border-[#16835b]"
        />
        <input
          value={area}
          onChange={(e) => setArea(e.target.value)}
          placeholder="Area / LGA"
          className="h-10 rounded-lg border border-[#e2e6dc] bg-white px-3 text-xs outline-none focus:border-[#16835b]"
        />
        <button
          onClick={add}
          className="h-10 rounded-lg bg-[#147b55] px-4 text-xs font-bold text-white"
        >
          + Add market
        </button>
      </div>

      <div className="mt-6 space-y-5">
        {Object.entries(grouped).map(([cityName, cityMarkets]) => (
          <div key={cityName}>
            <div className="mb-2 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#526b57]">
              <MapPin size={14} className="text-[#16835b]" />
              {cityName}
              <span className="font-medium normal-case tracking-normal text-[#90988f]">
                · {cityMarkets[0]?.state}
              </span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {cityMarkets.map((market) => (
                <article
                  key={market.id}
                  className="rounded-xl border border-[#e9ebe4] bg-[#fcfcf9] p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-extrabold">{market.name}</div>
                      <div className="mt-1 text-xs text-[#839087]">{market.area}</div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-1 text-[9px] font-extrabold ${
                        market.status === "Pilot"
                          ? "bg-[#eaf5e9] text-[#147b55]"
                          : "bg-[#fff2dd] text-[#8a641f]"
                      }`}
                    >
                      {market.status === "Pilot" ? "PILOT" : "PLANNED"}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
