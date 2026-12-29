import { Camera, X } from "lucide-react";
import { PILOT_MARKET_NAMES, type Product } from "@/data/priceLensData";

export function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#17241c]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onMouseDown={(e) => e.target === e.currentTarget && close()}
    >
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-[24px] bg-white p-5 shadow-2xl sm:rounded-[24px] sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-extrabold">{title}</h2>
          <button
            onClick={close}
            className="rounded-lg p-2 text-[#748078] hover:bg-[#f3f4ef]"
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function SubmissionModal({
  close,
  formName,
  setFormName,
  formMarket,
  setFormMarket,
  formPrice,
  setFormPrice,
  formUnit,
  setFormUnit,
  formDate,
  setFormDate,
  photoName,
  setPhotoName,
  onSubmit,
}: {
  close: () => void;
  formName: string;
  setFormName: (v: string) => void;
  formMarket: string;
  setFormMarket: (v: string) => void;
  formPrice: string;
  setFormPrice: (v: string) => void;
  formUnit: string;
  setFormUnit: (v: string) => void;
  formDate: string;
  setFormDate: (v: string) => void;
  photoName: string;
  setPhotoName: (v: string) => void;
  onSubmit: () => void;
}) {
  return (
    <Modal title="Share a community price" close={close}>
      <p className="mb-4 text-xs leading-5 text-[#758078]">
        Submissions remain pending until an administrator reviews and approves them. Saved locally
        in this demo.
      </p>

      <label className="mb-1 block text-xs font-bold text-[#52675a]">Product name</label>
      <input
        value={formName}
        onChange={(e) => setFormName(e.target.value)}
        placeholder="e.g. Local rice"
        className="mb-3 h-11 w-full rounded-xl border border-[#e7e9e1] bg-[#fcfcf9] px-3 text-sm outline-none focus:border-[#16835b]"
      />

      <label className="mb-1 block text-xs font-bold text-[#52675a]">Market</label>
      <select
        value={formMarket}
        onChange={(e) => setFormMarket(e.target.value)}
        className="mb-3 h-11 w-full rounded-xl border border-[#e7e9e1] bg-[#fcfcf9] px-3 text-sm font-semibold outline-none focus:border-[#16835b]"
      >
        {PILOT_MARKET_NAMES.map((m) => (
          <option key={m}>{m}</option>
        ))}
      </select>

      <div className="mb-3 grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-xs font-bold text-[#52675a]">Price (₦)</label>
          <input
            type="number"
            min="1"
            value={formPrice}
            onChange={(e) => setFormPrice(e.target.value)}
            placeholder="e.g. 7800"
            className="h-11 w-full rounded-xl border border-[#e7e9e1] bg-[#fcfcf9] px-3 text-sm outline-none focus:border-[#16835b]"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-[#52675a]">Unit / size</label>
          <input
            value={formUnit}
            onChange={(e) => setFormUnit(e.target.value)}
            placeholder="e.g. paint bucket"
            className="h-11 w-full rounded-xl border border-[#e7e9e1] bg-[#fcfcf9] px-3 text-sm outline-none focus:border-[#16835b]"
          />
        </div>
      </div>

      <label className="mb-1 block text-xs font-bold text-[#52675a]">Date observed</label>
      <input
        type="date"
        value={formDate}
        onChange={(e) => setFormDate(e.target.value)}
        className="mb-3 h-11 w-full rounded-xl border border-[#e7e9e1] bg-[#fcfcf9] px-3 text-sm outline-none focus:border-[#16835b]"
      />

      <label className="mb-1 block text-xs font-bold text-[#52675a]">Photo (optional)</label>
      <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-[#d7dfd5] p-3 text-xs font-semibold text-[#738076] hover:bg-[#f8faf6]">
        <Camera size={16} />
        <span className="truncate">{photoName || "Choose photo (receipt or price tag)"}</span>
        <input
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => setPhotoName(e.target.files?.[0]?.name ?? "")}
        />
      </label>

      <button
        onClick={onSubmit}
        className="mt-5 w-full rounded-xl bg-[#147b55] py-3 text-sm font-bold text-white hover:bg-[#0f6848]"
      >
        Submit for review
      </button>
    </Modal>
  );
}

export function AlertModal({
  close,
  products,
  alertName,
  setAlertName,
  alertTarget,
  setAlertTarget,
  onSubmit,
}: {
  close: () => void;
  products: Product[];
  alertName: string;
  setAlertName: (v: string) => void;
  alertTarget: string;
  setAlertTarget: (v: string) => void;
  onSubmit: () => void;
}) {
  return (
    <Modal title="Create a price alert" close={close}>
      <p className="mb-4 text-xs leading-5 text-[#758078]">
        In-app alerts compare your target against displayed sample prices. No SMS, email, or push
        notifications are connected in this MVP.
      </p>
      <label className="mb-1 block text-xs font-bold text-[#52675a]">Product</label>
      <select
        value={alertName}
        onChange={(e) => setAlertName(e.target.value)}
        className="mb-3 h-11 w-full rounded-xl border border-[#e7e9e1] bg-[#fcfcf9] px-3 text-sm font-semibold outline-none focus:border-[#16835b]"
      >
        {products.map((p) => (
          <option key={p.id}>{p.name}</option>
        ))}
      </select>
      <label className="mb-1 block text-xs font-bold text-[#52675a]">Target price (₦)</label>
      <input
        type="number"
        min="1"
        value={alertTarget}
        onChange={(e) => setAlertTarget(e.target.value)}
        placeholder="Alert me at or below"
        className="h-11 w-full rounded-xl border border-[#e7e9e1] bg-[#fcfcf9] px-3 text-sm outline-none focus:border-[#16835b]"
      />
      <button
        onClick={onSubmit}
        className="mt-5 w-full rounded-xl bg-[#147b55] py-3 text-sm font-bold text-white hover:bg-[#0f6848]"
      >
        Save alert
      </button>
    </Modal>
  );
}

export function VendorListingModal({
  close,
  vendorName,
  setVendorName,
  vendorProduct,
  setVendorProduct,
  vendorMarket,
  setVendorMarket,
  vendorUnit,
  setVendorUnit,
  vendorPrice,
  setVendorPrice,
  onSubmit,
}: {
  close: () => void;
  vendorName: string;
  setVendorName: (v: string) => void;
  vendorProduct: string;
  setVendorProduct: (v: string) => void;
  vendorMarket: string;
  setVendorMarket: (v: string) => void;
  vendorUnit: string;
  setVendorUnit: (v: string) => void;
  vendorPrice: string;
  setVendorPrice: (v: string) => void;
  onSubmit: () => void;
}) {
  return (
    <Modal title="Add a vendor listing" close={close}>
      <p className="mb-4 text-xs leading-5 text-[#758078]">
        Saved locally in this browser demo. Connect PostgreSQL to publish listings across users.
      </p>
      <label className="mb-1 block text-xs font-bold text-[#52675a]">Business name</label>
      <input
        value={vendorName}
        onChange={(e) => setVendorName(e.target.value)}
        placeholder="Your shop or business"
        className="mb-3 h-11 w-full rounded-xl border border-[#e7e9e1] bg-[#fcfcf9] px-3 text-sm outline-none focus:border-[#16835b]"
      />
      <label className="mb-1 block text-xs font-bold text-[#52675a]">Product name</label>
      <input
        value={vendorProduct}
        onChange={(e) => setVendorProduct(e.target.value)}
        placeholder="e.g. Local rice"
        className="mb-3 h-11 w-full rounded-xl border border-[#e7e9e1] bg-[#fcfcf9] px-3 text-sm outline-none focus:border-[#16835b]"
      />
      <label className="mb-1 block text-xs font-bold text-[#52675a]">Market</label>
      <select
        value={vendorMarket}
        onChange={(e) => setVendorMarket(e.target.value)}
        className="mb-3 h-11 w-full rounded-xl border border-[#e7e9e1] bg-[#fcfcf9] px-3 text-sm font-semibold outline-none focus:border-[#16835b]"
      >
        {PILOT_MARKET_NAMES.map((m) => (
          <option key={m}>{m}</option>
        ))}
      </select>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-xs font-bold text-[#52675a]">Unit</label>
          <input
            value={vendorUnit}
            onChange={(e) => setVendorUnit(e.target.value)}
            placeholder="e.g. 50kg bag"
            className="h-11 w-full rounded-xl border border-[#e7e9e1] bg-[#fcfcf9] px-3 text-sm outline-none focus:border-[#16835b]"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-[#52675a]">Price (₦)</label>
          <input
            type="number"
            min="1"
            value={vendorPrice}
            onChange={(e) => setVendorPrice(e.target.value)}
            placeholder="Enter price"
            className="h-11 w-full rounded-xl border border-[#e7e9e1] bg-[#fcfcf9] px-3 text-sm outline-none focus:border-[#16835b]"
          />
        </div>
      </div>
      <button
        onClick={onSubmit}
        className="mt-5 w-full rounded-xl bg-[#147b55] py-3 text-sm font-bold text-white hover:bg-[#0f6848]"
      >
        Save listing
      </button>
    </Modal>
  );
}
