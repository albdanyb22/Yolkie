import type { FridgeItem } from "./logic";

const ADDED = "2026-10-03";

export const FRIDGE_ITEMS: FridgeItem[] = [
  { id: "chicken", name: "Chicken breast 500 g", quantity: "500 g", category: "Meat", form: "raw-meat", addedAt: ADDED, opened: false, image: "/fridge/chicken.jpg", hero: "/fridge/chicken-hero.jpg" },
  { id: "queso", name: "Queso fresco 250 g", quantity: "250 g", category: "Dairy", form: "packaged", addedAt: ADDED, opened: true, openedAt: "2026-10-05", image: "/fridge/queso.jpg", hero: "/fridge/queso-hero.jpg" },
  { id: "spinach", name: "Spinach bunch", quantity: "1 bunch", category: "Produce", form: "whole", addedAt: ADDED, opened: false, image: "/fridge/spinach.jpg" },
  { id: "avocado", name: "Avocado × 3", quantity: "3", category: "Produce", form: "whole", addedAt: ADDED, opened: false, image: "/fridge/avocado.jpg" },
  { id: "yogurt", name: "Plain yogurt 1 L", quantity: "1 L", category: "Dairy", form: "packaged", addedAt: ADDED, printedDate: "2026-10-08", opened: false, image: "/fridge/yogurt.jpg", hero: "/fridge/yogurt-hero.jpg" },
  { id: "eggs", name: "Eggs × 12", quantity: "12", category: "Dairy", form: "packaged", addedAt: ADDED, opened: false, image: "/fridge/eggs.jpg" },
  { id: "bread", name: "Sliced bread", quantity: "1", category: "Bakery", form: "bread", addedAt: ADDED, opened: false, image: "/fridge/bread.jpg" },
  { id: "milk", name: "Evaporated milk × 2", quantity: "2", category: "Pantry", form: "packaged", addedAt: ADDED, opened: false, image: "/fridge/milk.jpg" },
  { id: "strawberries", name: "Strawberries", quantity: "1", category: "Produce", form: "whole", addedAt: ADDED, printedDate: "2026-10-05", opened: false, image: "/fridge/strawberries.jpg" },
  { id: "rice", name: "Cooked rice", quantity: "1", category: "Prepared", form: "cooked", addedAt: ADDED, opened: false, image: "/fridge/rice.jpg" },
];

export { RECIPES } from "./recipes";

export const PICKUP = {
  kicker: "Pickup today",
  title: "Today, 7:30 to 9:00 pm",
  body: "Pan de yema × 6 from Rosa",
  threadId: "pan-de-yema",
} as const;

export const CATEGORY_ORDER = ["Dairy", "Bakery", "Pantry", "Produce", "Meat", "Prepared"] as const;

export function cloneItems(): FridgeItem[] {
  return FRIDGE_ITEMS.map((item) => ({ ...item }));
}
