import { CATEGORY_ORDER, cloneItems, FRIDGE_ITEMS } from "./catalog";
import { freshness, type FridgeItem } from "./logic";

export type FridgeStateName =
  | "default"
  | "nothing-needs-attention"
  | "empty"
  | "loading"
  | "item-posted"
  | "after-capture"
  | "past-date-expanded"
  | "pickup-today"
  | "used";

export type ItemStateName =
  | "sealed-yogurt"
  | "chicken"
  | "opened-queso"
  | "shared-yogurt"
  | "past-date"
  | "edit-sheet"
  | "yogurt-after-opening"
  | "loading";

const ITEM_STATE: Record<ItemStateName, string> = {
  "sealed-yogurt": "yogurt",
  chicken: "chicken",
  "opened-queso": "queso",
  "shared-yogurt": "yogurt",
  "past-date": "yogurt",
  "edit-sheet": "yogurt",
  "yogurt-after-opening": "yogurt",
  loading: "yogurt",
};

export function isFridgeState(value: string | undefined): value is FridgeStateName {
  return (
    value === "default" ||
    value === "nothing-needs-attention" ||
    value === "empty" ||
    value === "loading" ||
    value === "item-posted" ||
    value === "after-capture" ||
    value === "past-date-expanded" ||
    value === "pickup-today" ||
    value === "used"
  );
}

export function isItemState(value: string | undefined): value is ItemStateName {
  return value != null && value in ITEM_STATE;
}

function previewItems(items: FridgeItem[], state: FridgeStateName | undefined): FridgeItem[] {
  if (state === "empty") return [];
  if (state === "nothing-needs-attention") {
    return items.filter((item) => {
      const status = freshness(item);
      return status === "fresh" || status === "past";
    });
  }
  if (state === "item-posted") {
    return items.map((item) => (item.id === "yogurt" ? { ...item, postId: "yogurt" } : item));
  }
  return items;
}

export function groupFridge(items: FridgeItem[], state?: string) {
  const named = isFridgeState(state) ? state : undefined;
  const seeded = named != null && named !== "used";
  const source = previewItems(seeded ? cloneItems() : items, named);
  const attention = source.filter((item) => {
    const status = freshness(item);
    return status === "today" || status === "soon";
  });
  const fresh = source.filter((item) => freshness(item) === "fresh");
  const past = source.filter((item) => freshness(item) === "past");
  const groups = CATEGORY_ORDER.map((category) => ({
    category,
    items: fresh.filter((item) => item.category === category),
  })).filter((group) => group.items.length > 0);

  return {
    attention,
    groups,
    past,
    loading: named === "loading",
    calm: named === "nothing-needs-attention",
    empty: named === "empty" || (named == null && source.length === 0),
    pastOpen: named === "past-date-expanded",
    pickup: named === "pickup-today",
    toast: named === "after-capture" ? ("added" as const) : named === "used" ? ("used" as const) : null,
    showRecipes: named !== "nothing-needs-attention" && named !== "empty",
  };
}

export function resolveItem(storeItems: FridgeItem[], id: string, state?: string): {
  item?: FridgeItem;
  sheet: boolean;
  loading: boolean;
} {
  if (state === "loading") return { sheet: false, loading: true };
  if (isItemState(state)) return { item: overlayItem(state), sheet: state === "edit-sheet", loading: false };
  return { item: storeItems.find((item) => item.id === id), sheet: false, loading: false };
}

function overlayItem(state: ItemStateName): FridgeItem {
  const base = FRIDGE_ITEMS.find((item) => item.id === ITEM_STATE[state]);
  if (!base) throw new Error(`Missing fridge item for state ${state}`);
  const item = { ...base };
  if (state === "shared-yogurt") item.postId = "yogurt";
  if (state === "past-date") {
    item.printedDate = "2026-10-05";
    item.opened = false;
    item.openedAt = undefined;
    item.editedDate = undefined;
    item.postId = undefined;
  }
  if (state === "yogurt-after-opening") {
    item.opened = true;
    item.openedAt = "2026-10-06";
    item.editedDate = undefined;
    item.postId = undefined;
  }
  if (state === "sealed-yogurt" || state === "edit-sheet") {
    item.opened = false;
    item.openedAt = undefined;
    item.editedDate = undefined;
    item.postId = undefined;
    item.printedDate = "2026-10-08";
  }
  return item;
}
