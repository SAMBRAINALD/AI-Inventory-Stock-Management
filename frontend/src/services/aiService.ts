import { USE_MOCK_DATA, apiClient, mockDelay } from "./apiClient";
import { mockProducts, mockCategories, mockSuppliers, mockSales, topSellingProducts } from "../data/mockData";
import { formatCurrency } from "../utils/format";
import type { Product } from "../types";

const GREETINGS = ["hi", "hello", "hey", "yo", "good morning", "good afternoon", "good evening"];

const HELP_TEXT =
  'I can help with almost anything about your stock — try things like:\n' +
  '• "how much rice do we have?" or "do we have onions?"\n' +
  '• "what\'s the price of bluetooth earbuds?"\n' +
  '• "which products are low in stock?" or "what\'s out of stock?"\n' +
  '• "what should I restock this week?"\n' +
  '• "who supplies paneer?" or "how many suppliers do we have?"\n' +
  '• "which category has the most products?"\n' +
  '• "which product sells most?" or "predict next month demand"\n' +
  '• "what\'s my total inventory value?" or "how much revenue have we made?"\n' +
  '• "anything expiring soon?"\n' +
  'Just ask naturally — I\'ll do my best with whatever you type.';

const lowStock = () => mockProducts.filter((p) => p.stock_status === "low_stock");
const outOfStock = () => mockProducts.filter((p) => p.stock_status === "out_of_stock");

function normalizeWord(w: string): string {
  const lower = w.toLowerCase();
  if (lower.length > 4 && lower.endsWith("es")) return lower.slice(0, -2);
  if (lower.length > 3 && lower.endsWith("s")) return lower.slice(0, -1);
  return lower;
}

function findProductsInQuestion(q: string): Product[] {
  const qWords = new Set(q.split(/\W+/).filter(Boolean).map(normalizeWord));
  const matches: Product[] = [];
  for (const p of mockProducts) {
    const nameLower = p.name.toLowerCase();
    if (q.includes(nameLower)) {
      matches.push(p);
      continue;
    }
    const words = nameLower.split(/\W+/).filter((w) => w.length > 3);
    if (words.some((w) => qWords.has(normalizeWord(w)))) matches.push(p);
  }
  return matches;
}

function productDetail(p: Product): string {
  const lines = [
    `SKU: ${p.sku}`,
    `Category: ${p.category_name ?? "uncategorized"}`,
    `Supplier: ${p.supplier_name ?? "unassigned"}`,
    `Brand: ${p.brand ?? "n/a"}`,
    `Purchase price: ${formatCurrency(p.purchase_price)}`,
    `Selling price: ${formatCurrency(p.selling_price)}`,
    `Reorder threshold: ${p.minimum_stock} ${p.unit} (max ${p.maximum_stock})`,
    `Status: ${p.stock_status.replace("_", " ")}`,
  ];
  if (p.expiry_date) lines.push(`Expiry date: ${p.expiry_date}`);
  return `${p.name} — ${p.quantity} ${p.unit} in stock\n   ${lines.join("\n   ")}`;
}

function unitsSoldFor(name: string): number {
  return topSellingProducts.find((t) => t.name === name)?.unitsSold ?? 0;
}

function generateMockReply(question: string): string {
  const q = question.toLowerCase().trim();

  if (!q) {
    return "Ask me anything about your stock, prices, suppliers, or categories.";
  }

  if (GREETINGS.some((g) => q === g || (q.length < 20 && q.startsWith(g)))) {
    return "Hey there! Ask me about stock levels, restocking, prices, suppliers, categories, best sellers, or a specific item — e.g. \"how much rice do we have?\" or \"do we have onions?\".";
  }

  if (q.includes("what can you") || q.includes("what do you do") || q === "help" || q.includes("what should i ask")) {
    return HELP_TEXT;
  }

  const mentioned = findProductsInQuestion(q);
  if (mentioned.length > 0) {
    const wantsPrice = ["price", "cost", "worth", "sell for", "mrp"].some((k) => q.includes(k));
    const wantsSupplier = q.includes("supplier") || q.includes("vendor") || q.includes("who supplies") || q.includes("who supplied");
    const wantsCategory = q.includes("category") || q.includes("categories");
    const wantsExpiry = q.includes("expir");
    const wantsSales = q.includes("sold") || q.includes("units sold") || q.includes("sell most") || q.includes("selling");
    const wantsQuantityOnly =
      /\bhow (much|many)\b/.test(q) || q.includes("do we have") || q.includes("stock of") || q.includes("left") || q.includes("quantity of");
    const wantsYesNo = /^(do|is|are|does)\b/.test(q) && !wantsQuantityOnly;

    if (mentioned.length === 1) {
      const p = mentioned[0];
      if (wantsPrice) {
        return `${p.name}: purchase price ${formatCurrency(p.purchase_price)}, selling price ${formatCurrency(p.selling_price)} per ${p.unit}.`;
      }
      if (wantsSupplier) {
        return `${p.name} is supplied by ${p.supplier_name ?? "no supplier on record"}.`;
      }
      if (wantsCategory) {
        return `${p.name} is in the '${p.category_name ?? "uncategorized"}' category.`;
      }
      if (wantsExpiry) {
        return p.expiry_date
          ? `${p.name} expires on ${p.expiry_date}.`
          : `${p.name} doesn't have an expiry date on record.`;
      }
      if (wantsSales) {
        const units = unitsSoldFor(p.name);
        return units > 0
          ? `${p.name} has sold ${units} units recently — ${units >= 200 ? "one of your best movers." : "steady, unremarkable sales."}`
          : `I don't have recent sales history for ${p.name} yet.`;
      }
      if (wantsYesNo) {
        return p.quantity > 0
          ? `Yes — you have ${p.quantity} ${p.unit} of ${p.name} in stock (${p.stock_status.replace("_", " ")}).`
          : `No — ${p.name} is currently out of stock.`;
      }
      if (wantsQuantityOnly) {
        return `You have ${p.quantity} ${p.unit} of ${p.name} in stock${
          p.quantity <= p.minimum_stock ? ` — that's at or below the ${p.minimum_stock} ${p.unit} reorder threshold, worth restocking soon.` : "."
        }`;
      }
      return `Here's what I have on ${productDetail(p)}`;
    }

    const isComparison = q.includes(" vs ") || q.includes("compare") || q.includes(" or ");
    if (isComparison && mentioned.length <= 4) {
      const lines = mentioned
        .map(
          (p) =>
            `• ${p.name} — ${p.quantity} ${p.unit} in stock, sells for ${formatCurrency(p.selling_price)} (${p.stock_status.replace("_", " ")})`
        )
        .join("\n");
      return `Comparing ${mentioned.map((p) => p.name).join(" vs ")}:\n${lines}`;
    }

    const lines = mentioned
      .slice(0, 8)
      .map((p) => `• ${p.name} — ${p.quantity} ${p.unit} (${p.stock_status.replace("_", " ")})`)
      .join("\n");
    return `I found ${mentioned.length} matching products:\n${lines}`;
  }

  if (q.includes("low") && q.includes("stock")) {
    const items = lowStock();
    if (items.length === 0) return "Good news — nothing is currently running low on stock.";
    return `${items.length} product(s) are low in stock:\n${items
      .map((p) => `• ${p.name} — ${p.quantity} ${p.unit} left (threshold ${p.minimum_stock})`)
      .join("\n")}`;
  }

  if (q.includes("out of stock") || q.includes("out-of-stock")) {
    const items = outOfStock();
    if (items.length === 0) return "Everything is currently in stock — nothing to reorder urgently.";
    return `${items.length} product(s) are completely out of stock:\n${items
      .map((p) => `• ${p.name} (supplier: ${p.supplier_name ?? "unassigned"})`)
      .join("\n")}`;
  }

  if (q.includes("restock") || q.includes("reorder")) {
    const items = [...outOfStock(), ...lowStock()];
    if (items.length === 0) return "You're well stocked — no restocking needed this week.";
    return `I'd prioritize restocking these this week:\n${items
      .slice(0, 6)
      .map((p) => `• ${p.name} — order at least ${Math.max(p.minimum_stock * 2 - p.quantity, p.minimum_stock)} ${p.unit} from ${p.supplier_name ?? "your supplier"}`)
      .join("\n")}`;
  }

  if (q.includes("sells most") || q.includes("best sell") || q.includes("top sell") || q.includes("most popular") || q.includes("bestseller")) {
    return `Your top-selling products:\n${topSellingProducts
      .map((t, i) => `${i + 1}. ${t.name} — ${t.unitsSold} units`)
      .join("\n")}`;
  }

  if (q.includes("worst sell") || q.includes("least sell") || q.includes("slow mov") || q.includes("not selling")) {
    const slow = [...mockProducts].sort((a, b) => unitsSoldFor(a.name) - unitsSoldFor(b.name)).slice(0, 5);
    return `Your slowest movers by recent sales:\n${slow
      .map((p) => `• ${p.name} — ${unitsSoldFor(p.name)} units sold`)
      .join("\n")}`;
  }

  if (q.includes("predict") || q.includes("demand") || q.includes("forecast")) {
    return `Based on recent sales velocity, demand next month is likely to rise ~12-18% for fast movers like ${topSellingProducts[0].name} and ${topSellingProducts[1].name}. I'd suggest increasing reorder quantities for those by roughly 15% and keeping an eye on ${lowStock()[0]?.name ?? "your low-stock items"} since it's already trending down.`;
  }

  if (q.includes("expir")) {
    const withExpiry = mockProducts.filter((p) => p.expiry_date);
    if (withExpiry.length === 0) {
      return "No products have expiry dates recorded yet — add expiry dates when creating or editing a product to track this.";
    }
    const lines = withExpiry.map((p) => `• ${p.name} — expires ${p.expiry_date}`).join("\n");
    return `Products with expiry dates on record:\n${lines}`;
  }

  if (q.includes("value") || q.includes("worth")) {
    const value = mockProducts.reduce((sum, p) => sum + p.purchase_price * p.quantity, 0);
    const retailValue = mockProducts.reduce((sum, p) => sum + p.selling_price * p.quantity, 0);
    return `Your current inventory is valued at approximately ${formatCurrency(value)} at purchase price (or ${formatCurrency(retailValue)} at selling price).`;
  }

  if (q.includes("revenue") || (q.includes("sales") && (q.includes("total") || q.includes("today") || q.includes("how much")))) {
    const total = mockSales.reduce((sum, s) => sum + s.total_amount, 0);
    return `You've recorded ${mockSales.length} sale(s) totalling ${formatCurrency(total)} in revenue so far.`;
  }

  if (q.includes("categor")) {
    if (q.includes("how many")) {
      return `You have ${mockCategories.length} product categories set up.`;
    }
    const counts = mockCategories.map((c) => ({
      name: c.name,
      count: mockProducts.filter((p) => p.category_id === c.id).length,
    }));
    if (q.includes("most") || q.includes("biggest") || q.includes("largest")) {
      const top = [...counts].sort((a, b) => b.count - a.count)[0];
      return `'${top.name}' has the most products — ${top.count} of them.`;
    }
    const lines = counts.map((c) => `• ${c.name} — ${c.count} product(s)`).join("\n");
    return `Here's your product breakdown by category:\n${lines}`;
  }

  if (q.includes("supplier") || q.includes("vendor")) {
    if (q.includes("how many")) {
      return `You have ${mockSuppliers.length} supplier(s) on record.`;
    }
    const lines = mockSuppliers
      .map((s) => {
        const count = mockProducts.filter((p) => p.supplier_id === s.id).length;
        return `• ${s.name} — supplies ${count} product(s)`;
      })
      .join("\n");
    return `Your suppliers:\n${lines}`;
  }

  if (q.includes("how many products") || q.includes("total products") || q.includes("number of products") || q.includes("how many items")) {
    const totalUnits = mockProducts.reduce((sum, p) => sum + p.quantity, 0);
    return `You have ${mockProducts.length} distinct products in the system, totalling ${totalUnits} units in stock.`;
  }

  if (q.includes("most expensive") || q.includes("highest price") || q.includes("costliest")) {
    const top = [...mockProducts].sort((a, b) => b.selling_price - a.selling_price)[0];
    return `Your most expensive product is ${top.name} at ${formatCurrency(top.selling_price)} per ${top.unit}.`;
  }

  if (q.includes("cheapest") || q.includes("lowest price")) {
    const bottom = [...mockProducts].sort((a, b) => a.selling_price - b.selling_price)[0];
    return `Your cheapest product is ${bottom.name} at ${formatCurrency(bottom.selling_price)} per ${bottom.unit}.`;
  }

  if (q.includes("profit") || q.includes("margin")) {
    const withMargin = mockProducts.map((p) => ({
      ...p,
      margin: p.selling_price - p.purchase_price,
      marginPct: ((p.selling_price - p.purchase_price) / p.purchase_price) * 100,
    }));
    const best = [...withMargin].sort((a, b) => b.marginPct - a.marginPct)[0];
    return `${best.name} has your best margin — ${formatCurrency(best.margin)} per ${best.unit} (about ${best.marginPct.toFixed(0)}% over cost).`;
  }

  return HELP_TEXT;
}

export const aiService = {
  async ask(question: string): Promise<string> {
    if (USE_MOCK_DATA) {
      return mockDelay(generateMockReply(question), 700);
    }
    const { data } = await apiClient.post<{ answer: string }>("/ai/ask", { question });
    return data.answer;
  },
};
