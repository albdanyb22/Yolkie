import { daysFromToday, freshness, freshnessLabel, expiryOf, type FridgeItem } from "./logic";

export type FridgeUse = {
  itemId: string;
  name: string;
  amount: string;
  whole?: boolean;
  take?: number;
};

export type PantryUse = {
  name: string;
  amount: string;
  optional?: boolean;
};

export type RecipeStep = {
  text: string;
  minutes?: number;
};

export type Recipe = {
  id: string;
  title: string;
  time: string;
  servings: string;
  level: string;
  uses: string;
  image: string;
  fridge: FridgeUse[];
  pantry: PantryUse[];
  steps: RecipeStep[];
};

export type IngredientRow = {
  itemId?: string;
  name: string;
  amount: string;
  badge: string | null;
  optional?: boolean;
  gone?: boolean;
  use?: FridgeUse;
};

export type RecipeDetail = {
  summary: string;
  chips: IngredientRow[];
  fridge: IngredientRow[];
  pantry: IngredientRow[];
};

const skilletFridge: FridgeUse[] = [
  { itemId: "chicken", name: "Chicken breast", amount: "500 g", whole: true },
  { itemId: "spinach", name: "Spinach", amount: "1 bunch", whole: true },
];

const toastFridge: FridgeUse[] = [
  { itemId: "avocado", name: "Avocado", amount: "1 of 3", take: 1 },
  { itemId: "queso", name: "Queso fresco", amount: "60 g", take: 60 },
  { itemId: "bread", name: "Sliced bread", amount: "2 slices" },
];

export const RECIPES: Recipe[] = [
  {
    id: "skillet",
    title: "Chicken & spinach skillet",
    time: "20 min",
    servings: "2 servings",
    level: "Easy",
    uses: "Uses chicken + spinach",
    image: "/fridge/skillet.jpg",
    fridge: skilletFridge,
    pantry: [
      { name: "Garlic", amount: "2 cloves" },
      { name: "Olive oil", amount: "1 tbsp" },
      { name: "Salt and pepper", amount: "" },
      { name: "Lemon", amount: "½", optional: true },
    ],
    steps: [
      { text: "Cut the chicken into strips and season with salt and pepper." },
      { text: "Heat the oil in a pan and cook the chicken until golden on all sides.", minutes: 8 },
      { text: "Add the chopped garlic and cook for 1 minute." },
      { text: "Add the spinach and stir until it wilts.", minutes: 2 },
      { text: "Squeeze the lemon on top and serve." },
    ],
  },
  {
    id: "toast",
    title: "Avocado & queso toast",
    time: "10 min",
    servings: "1 serving",
    level: "Easy",
    uses: "Uses avocado + queso",
    image: "/fridge/toast.jpg",
    fridge: toastFridge,
    pantry: [
      { name: "Lime", amount: "½" },
      { name: "Salt", amount: "" },
      { name: "Chili flakes", amount: "", optional: true },
    ],
    steps: [
      { text: "Toast the bread.", minutes: 3 },
      { text: "Mash the avocado with lime juice and a pinch of salt." },
      { text: "Spread it on the toast and crumble the queso fresco on top." },
      { text: "Add chili flakes if you like." },
    ],
  },
];

export function recipeById(id: string): Recipe | undefined {
  return RECIPES.find((recipe) => recipe.id === id);
}

export function recipeCards(items: FridgeItem[]): Recipe[] {
  return RECIPES.filter((recipe) => attentionScore(recipe, items) > 0).sort((a, b) => attentionScore(b, items) - attentionScore(a, items));
}

export function recipesForItem(itemId: string, items: FridgeItem[]): Recipe[] {
  return recipeCards(items).filter((recipe) => recipe.fridge.some((use) => use.itemId === itemId));
}

export function fridgeSummary(count: number): string {
  if (count === 1) return "Uses 1 thing from your fridge";
  return `Uses ${count} things from your fridge`;
}

export function minuteLabel(minutes: number): string {
  return `${minutes} ${minutes === 1 ? "minute" : "minutes"}`;
}

export function recipeDetail(recipe: Recipe, items: FridgeItem[], missingId?: string): RecipeDetail {
  const ranked = recipe.fridge
    .map((use, index) => classify(use, items.find((item) => item.id === use.itemId), missingId === use.itemId, index))
    .filter((row) => row.place !== "skip")
    .sort((a, b) => a.left - b.left || a.index - b.index);
  const fridge = ranked.filter((row) => row.place === "fridge");
  const gone = ranked.filter((row) => row.place === "also");
  return {
    summary: fridgeSummary(fridge.length),
    chips: fridge,
    fridge,
    pantry: [...gone, ...recipe.pantry.map(pantryRow)],
  };
}

export function cookedPatch(item: FridgeItem, use: FridgeUse): { remove: boolean; patch?: Partial<FridgeItem> } {
  if (use.whole) return { remove: true };
  if (use.take == null) return { remove: false };
  const match = /^(\d+)\s*(.*)$/.exec(item.quantity.trim());
  if (!match) return { remove: false };
  const next = Number(match[1]) - use.take;
  if (next <= 0) return { remove: true };
  const quantity = match[2] ? `${next} ${match[2]}` : String(next);
  const name = /×\s*\d+/.test(item.name) ? item.name.replace(/×\s*\d+/, `× ${next}`) : item.name.replace(match[1], String(next));
  return { remove: false, patch: { quantity, name } };
}

function attentionScore(recipe: Recipe, items: FridgeItem[]): number {
  return recipe.fridge.filter((use) => {
    const item = items.find((entry) => entry.id === use.itemId);
    return Boolean(item && inFridge(item) && needsAttention(item));
  }).length;
}

function inFridge(item: FridgeItem): boolean {
  return !item.postId && freshness(item) !== "past";
}

function needsAttention(item: FridgeItem): boolean {
  const status = freshness(item);
  return status === "today" || status === "soon";
}

function classify(use: FridgeUse, item: FridgeItem | undefined, forced: boolean, index: number) {
  const left = item ? daysFromToday(expiryOf(item)) : Number.POSITIVE_INFINITY;
  const badge = item ? freshnessLabel(freshness(item)) : null;
  const row = { itemId: use.itemId, name: item?.name ?? use.name, amount: use.amount, badge, use, left, index, optional: false, gone: false };
  if (forced || !item || item.postId) return { ...row, place: "also" as const, badge: null, gone: true };
  if (!inFridge(item)) return { ...row, place: "skip" as const };
  return { ...row, place: "fridge" as const };
}

function pantryRow(use: PantryUse): IngredientRow {
  return { name: use.name, amount: use.amount, badge: null, optional: use.optional };
}
