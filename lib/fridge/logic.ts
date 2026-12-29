export const TODAY = "2026-10-06";

export const CATEGORIES = ["Meat", "Dairy", "Produce", "Bakery", "Pantry", "Prepared"] as const;
export type Category = (typeof CATEGORIES)[number];

export type FoodForm = "packaged" | "whole" | "raw-meat" | "raw-fish" | "seafood" | "cut" | "cooked" | "bread";

export type FridgeItem = {
  id: string;
  name: string;
  quantity: string;
  category: Category;
  form: FoodForm;
  addedAt: string;
  printedDate?: string;
  editedDate?: string;
  opened: boolean;
  openedAt?: string;
  postId?: string;
  offerWindows?: string[];
  autoAccept?: boolean;
  offerNote?: string;
  image?: string;
  hero?: string;
  estimatedDate?: string;
};

export type Freshness = "past" | "today" | "soon" | "fresh";

const WINDOWS: Record<Category, { sealedDays: number; openedDays: number; attentionDays: number }> = {
  Meat: { sealedDays: 3, openedDays: 1, attentionDays: 1 },
  Dairy: { sealedDays: 7, openedDays: 1, attentionDays: 2 },
  Produce: { sealedDays: 4, openedDays: 1, attentionDays: 2 },
  Bakery: { sealedDays: 7, openedDays: 2, attentionDays: 1 },
  Pantry: { sealedDays: 30, openedDays: 3, attentionDays: 3 },
  Prepared: { sealedDays: 2, openedDays: 1, attentionDays: 1 },
};

function parseDay(iso: string): number {
  return Date.parse(`${iso}T12:00:00`);
}

export function addDays(iso: string, days: number): string {
  const date = new Date(parseDay(iso));
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

export function daysFromToday(iso: string, today = TODAY): number {
  return Math.round((parseDay(iso) - parseDay(today)) / 86_400_000);
}

export function formatDay(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" }).format(new Date(parseDay(iso)));
}

export function expiryOf(item: FridgeItem): string {
  if (item.editedDate) return item.editedDate;
  if (item.opened) return addDays(item.openedAt ?? item.addedAt, WINDOWS[item.category].openedDays);
  if (item.printedDate) return item.printedDate;
  if (item.estimatedDate) return item.estimatedDate;
  return addDays(item.addedAt, WINDOWS[item.category].sealedDays);
}

export function categoryUseBy(category: Category, opened: boolean, from = TODAY): string {
  const days = opened ? WINDOWS[category].openedDays : WINDOWS[category].sealedDays;
  return addDays(from, days);
}

export function dateSource(item: FridgeItem): string {
  if (item.editedDate) return "You set this date.";
  if (item.opened || !item.printedDate) return "Estimated from the type of product.";
  return "Date read from the package.";
}

export function freshness(item: FridgeItem, today = TODAY): Freshness {
  const left = daysFromToday(expiryOf(item), today);
  if (left < 0) return "past";
  if (left === 0) return "today";
  if (left <= WINDOWS[item.category].attentionDays) return "soon";
  return "fresh";
}

export function freshnessLabel(status: Freshness): string | null {
  if (status === "today") return "Use today";
  if (status === "soon") return "Use soon";
  return null;
}

export function isShareable(item: FridgeItem, today = TODAY): boolean {
  if (daysFromToday(expiryOf(item), today) < 1) return false;
  if (item.opened || item.form === "cut" || item.form === "cooked") return false;
  if (item.form === "raw-meat" || item.form === "raw-fish" || item.form === "seafood") return false;
  return item.form === "bread" || item.form === "whole" || item.form === "packaged";
}

export function attentionAction(item: FridgeItem, today = TODAY): "share" | "use" {
  return isShareable(item, today) ? "share" : "use";
}

export function shareRestriction(item: FridgeItem, today = TODAY): string | null {
  if (isShareable(item, today) || freshness(item, today) === "past") return null;
  if (item.form === "raw-meat" || item.form === "raw-fish" || item.form === "seafood") {
    return "Raw meat and fish can't be shared.";
  }
  if (item.opened || item.form === "cut" || item.form === "cooked") return "Opened items can't be shared.";
  return null;
}

export function openItem(item: FridgeItem, today = TODAY): FridgeItem {
  return { ...item, opened: true, openedAt: today, editedDate: undefined };
}
