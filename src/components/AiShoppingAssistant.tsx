import { useState } from "react";
import { Bot, Send, Sparkles, X } from "lucide-react";
import {
  cheapestPrice,
  getPriceIntelligence,
  matchesProductQuery,
  money,
  recommendBudgetBasket,
  type Product,
} from "@/data/priceLensData";

type ChatMsg = {
  id: string;
  sender: "user" | "assistant";
  text: string;
};

type Props = {
  products: Product[];
  userLocation: string;
  onAddToBasket: (productName: string) => void;
};

const QUICK_PROMPTS = [
  "I have ₦100,000 for foodstuff",
  "Where can I buy shinkafa cheapest?",
  "What is the best deal today?",
];

function buildReply(query: string, products: Product[], userLocation: string): string {
  const lower = query.toLowerCase();

  // Budget optimizer detection (e.g. "100,000", "100k", "50000")
  const kMatch = lower.match(/(\d+(?:\.\d+)?)\s*k\b/);
  const numMatch = lower.replace(/,/g, "").match(/₦?\s*(\d{4,7})/);
  const budget = kMatch
    ? Math.round(Number(kMatch[1]) * 1000)
    : numMatch
      ? Number(numMatch[1])
      : null;

  if (budget && budget >= 3000) {
    const plan = recommendBudgetBasket(budget, products);
    if (plan.picks.length === 0) {
      return `With ${money(budget)}, try increasing the budget slightly — the lowest sample unit starts at ${money(
        Math.min(...products.map((p) => cheapestPrice(p).price)),
      )}.`;
    }
    const list = plan.picks
      .map(
        (item) =>
          `• ${item.product.name} (${item.product.unit}) — ${money(item.unitPrice)} at ${item.market}`,
      )
      .join("\n");
    return `Based on a ${money(budget)} budget (sample data, starting from ${userLocation}):\n${list}\n\nEstimated total: ${money(
      plan.total,
    )} (${money(plan.remaining)} left for transport or extras).`;
  }

  // Best deal query
  if (lower.includes("best deal") || lower.includes("good deal") || lower.includes("cheap")) {
    const ranked = [...products]
      .map((p) => ({ p, intel: getPriceIntelligence(p) }))
      .sort((a, b) => a.intel.diffPct - b.intel.diffPct);
    const matchedProduct = products.find((p) => {
      const tokens = lower.split(/\s+/).filter((t) => t.length >= 3);
      return tokens.some((t) => matchesProductQuery(p, t).match);
    });
    if (matchedProduct && !lower.includes("best deal")) {
      const intel = getPriceIntelligence(matchedProduct);
      return `${matchedProduct.icon} ${matchedProduct.name} (${matchedProduct.unit}):\n• Cheapest sample price: ${money(
        intel.best.price,
      )} at ${intel.best.market}\n• Market average: ${money(intel.avg)}\n• Rating: ${
        intel.rating
      } (${Math.abs(intel.diffPct)}% ${intel.diffPct <= 0 ? "below" : "above"} average)\n• Savings vs highest (${intel.high.market}): ${money(
        intel.savings,
      )}.`;
    }
    const top = ranked[0];
    if (top) {
      return `Top sample value right now is ${top.p.icon} ${top.p.name} (${top.p.unit}):\n• ${money(
        top.intel.best.price,
      )} at ${top.intel.best.market}\n• ${top.intel.rating} (${Math.abs(
        top.intel.diffPct,
      )}% below market average of ${money(top.intel.avg)}).`;
    }
  }

  // Direct multilingual product lookup
  const direct = products.find((p) => {
    const words = lower.replace(/[^a-z\s]/g, "").split(/\s+/).filter((w) => w.length >= 3);
    return words.some((w) => matchesProductQuery(p, w).match);
  });
  if (direct) {
    const intel = getPriceIntelligence(direct);
    return `${direct.icon} ${direct.name} (${direct.unit}):\n• Cheapest: ${money(
      intel.best.price,
    )} at ${intel.best.market}\n• Highest: ${money(intel.high.price)} at ${
      intel.high.market
    }\n• Intelligence rating: ${intel.rating}.`;
  }

  return `I'm the NaijaPrice demo shopping assistant! Try asking:\n• "I have ₦100,000 for foodstuff"\n• "Where can I buy shinkafa cheapest?" (Hausa/Yoruba/Igbo/Pidgin supported!)\n• "What is the best deal today?"`;
}

export function AiShoppingAssistant({ products, userLocation }: Props) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: "welcome",
      sender: "assistant",
      text: `Hi! Tell me your budget (e.g. "I have ₦100,000") or ask about a product in English, Hausa, Yoruba, Igbo, or Pidgin. (Uses illustrative sample data.)`,
    },
  ]);

  const send = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const userMsg: ChatMsg = { id: `u-${Date.now()}`, sender: "user", text: trimmed };
    const reply: ChatMsg = {
      id: `a-${Date.now() + 1}`,
      sender: "assistant",
      text: buildReply(trimmed, products, userLocation),
    };
    setMessages((prev) => [...prev, userMsg, reply]);
    setInput("");
  };

  return (
    <>
      {open && (
        <div className="fixed bottom-24 right-4 z-50 flex h-[430px] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-[22px] border border-[#dce6da] bg-white shadow-2xl sm:bottom-24 sm:right-6">
          <div className="flex items-center justify-between bg-[#147b55] px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <div className="grid h-8 w-8 place-items-center rounded-xl bg-white/15">
                <Bot size={17} />
              </div>
              <div>
                <div className="text-sm font-extrabold leading-tight">NaijaPrice AI</div>
                <div className="text-[10px] text-[#cce6d4]">Demo rule-based assistant</div>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="rounded-lg p-1.5 hover:bg-white/15"
              aria-label="Close AI assistant"
            >
              <X size={16} />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-[#f8f7f1] p-3">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`max-w-[88%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-xs leading-5 ${
                  m.sender === "user"
                    ? "ml-auto bg-[#147b55] font-semibold text-white"
                    : "border border-[#e6e8df] bg-white text-[#23342b]"
                }`}
              >
                {m.text}
              </div>
            ))}
          </div>

          <div className="border-t border-[#e9ebe4] bg-white p-2.5">
            <div className="mb-2 flex gap-1.5 overflow-x-auto pb-1">
              {QUICK_PROMPTS.map((qp) => (
                <button
                  key={qp}
                  onClick={() => send(qp)}
                  className="shrink-0 rounded-full border border-[#dce6da] bg-[#f4f8f1] px-2.5 py-1 text-[10px] font-bold text-[#147b55] hover:bg-[#e5f2e3]"
                >
                  {qp}
                </button>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
              className="flex items-center gap-2"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask budget or market question..."
                className="h-9 flex-1 rounded-xl border border-[#e2e6dc] bg-[#fcfcf9] px-3 text-xs outline-none focus:border-[#16835b]"
              />
              <button
                type="submit"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#147b55] text-white hover:bg-[#0f6848]"
                aria-label="Send message"
              >
                <Send size={14} />
              </button>
            </form>
          </div>
        </div>
      )}

      <button
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-20 right-4 z-50 flex items-center gap-2 rounded-full bg-[#147b55] px-4 py-3 text-xs font-extrabold text-white shadow-xl hover:bg-[#0f6848] sm:bottom-6 sm:right-6"
        aria-label="Open NaijaPrice AI assistant"
      >
        <Sparkles size={16} />
        <span>Ask AI</span>
      </button>
    </>
  );
}
