import type { Category, FoodForm } from "./logic";

export const NEARBY_FILTERS = ["All", "Fruit and veg", "Bakery", "Dairy", "Pantry"] as const;
export type NearbyFilter = (typeof NEARBY_FILTERS)[number];

export const RADII = [500, 1000, 2000] as const;
export type Radius = (typeof RADII)[number];

export type NearbyPost = {
  id: string;
  name: string;
  giver: string;
  initial: string;
  distanceM: number;
  area: string;
  useBy: string;
  filter: Exclude<NearbyFilter, "All">;
  category: Category;
  form: FoodForm;
  quantity: string;
  handoffs: number;
  memberSince: string;
  condition: string;
  note?: string;
  image: string;
  windows: [string, string];
  chatId: string;
};

export const NEARBY_POSTS: NearbyPost[] = [
  {
    id: "fresh-milk",
    name: "Fresh milk 1 L (sealed)",
    giver: "Diego",
    initial: "D",
    distanceM: 300,
    area: "Magdalena",
    useBy: "Thu 8 Oct",
    filter: "Dairy",
    category: "Dairy",
    form: "packaged",
    quantity: "1 L",
    handoffs: 2,
    memberSince: "2026",
    condition: "Sealed",
    image: "/fridge/nearby-milk.jpg",
    windows: ["Today, 7:00 to 9:00 pm", "Wed, 8:00 to 9:00 am"],
    chatId: "fresh-milk",
  },
  {
    id: "tomatoes",
    name: "Tomatoes × 5",
    giver: "Rosa",
    initial: "R",
    distanceM: 450,
    area: "Magdalena",
    useBy: "Fri 9 Oct",
    filter: "Fruit and veg",
    category: "Produce",
    form: "whole",
    quantity: "5",
    handoffs: 12,
    memberSince: "2026",
    condition: "Whole",
    image: "/fridge/nearby-tomatoes.jpg",
    windows: ["Today, 5:00 to 7:00 pm", "Fri, 8:00 to 9:00 am"],
    chatId: "tomatoes",
  },
  {
    id: "mandarins",
    name: "Mandarins 1 kg",
    giver: "Jorge",
    initial: "J",
    distanceM: 800,
    area: "Magdalena",
    useBy: "Sat 10 Oct",
    filter: "Fruit and veg",
    category: "Produce",
    form: "whole",
    quantity: "1 kg",
    handoffs: 8,
    memberSince: "2026",
    condition: "Whole",
    image: "/fridge/nearby-mandarins.jpg",
    windows: ["Sat, 10:00 to 12:00 pm", "Sat, 4:00 to 6:00 pm"],
    chatId: "mandarins",
  },
  {
    id: "pan-de-yema",
    name: "Pan de yema × 6",
    giver: "Rosa",
    initial: "R",
    distanceM: 450,
    area: "Magdalena",
    useBy: "Wed 7 Oct",
    filter: "Bakery",
    category: "Bakery",
    form: "bread",
    quantity: "6",
    handoffs: 12,
    memberSince: "2026",
    condition: "Sealed",
    note: "Leave it with the doorman if I'm out.",
    image: "/fridge/nearby-bread.jpg",
    windows: ["Today, 7:30 to 9:00 pm", "Wed, 8:00 to 9:00 am"],
    chatId: "pan-de-yema",
  },
];

export const REPORT_REASONS = [
  { id: "unsafe", label: "Unsafe or expired food", description: "Past its use-by date or not sealed or whole." },
  { id: "misleading", label: "Misleading description", description: "The photo or details do not match the item." },
  { id: "prohibited", label: "Prohibited item", description: "An item that is not suitable for sharing." },
  { id: "spam", label: "Spam or advertising", description: "Promotional content or repeated unwanted posts." },
  { id: "other", label: "Something else", description: "Another concern about this post." },
] as const;

export function radiusLabel(meters: number): string {
  return meters < 1000 ? `${meters} m` : `${meters / 1000} km`;
}

export function distanceLabel(meters: number): string {
  return `~${meters} m`;
}

export type FoodCardPost = {
  name: string;
  image: string;
  initial: string;
  distanceM: number;
  area: string;
  useBy: string;
  giver: string;
  handoffs: number;
  verified?: boolean;
};

export function cardMeta(post: Pick<FoodCardPost, "distanceM" | "area" | "useBy">): string {
  const place = `${post.area} · Use by ${post.useBy}`;
  if (post.distanceM <= 0) return place;
  return `${distanceLabel(post.distanceM)} · ${place}`;
}

export function cardAnnouncement(post: NearbyPost): string {
  return `${post.name}, ${distanceLabel(post.distanceM)}, use by ${post.useBy}, from ${post.giver}`;
}

export function giverTrust(post: Pick<FoodCardPost, "giver" | "handoffs" | "verified">): string {
  if (post.verified === false) return post.giver;
  return `${post.giver} · Verified · ${post.handoffs} handoffs`;
}

export function findPost(id: string): NearbyPost | undefined {
  return NEARBY_POSTS.find((post) => post.id === id);
}

type DeckInput = {
  radius: number;
  category: NearbyFilter;
  skipped: string[];
  requested: string[];
};

function eligible(input: DeckInput): NearbyPost[] {
  const requested = new Set(input.requested);
  const skipped = new Set(input.skipped);
  return NEARBY_POSTS.filter((post) => !requested.has(post.id))
    .filter((post) => post.distanceM <= input.radius)
    .filter((post) => input.category === "All" || post.filter === input.category)
    .sort((a, b) => a.distanceM - b.distanceM);
}

export function deckView(input: DeckInput): {
  cards: NearbyPost[];
  mode: "deck" | "caught-up" | "empty-category";
  skippedCount: number;
} {
  const pool = eligible(input);
  const skipped = new Set(input.skipped);
  const cards = pool.filter((post) => !skipped.has(post.id));
  const skippedCount = pool.filter((post) => skipped.has(post.id)).length;
  if (cards.length > 0) return { cards, mode: "deck", skippedCount };
  if (pool.length === 0 && input.category !== "All") {
    const anyNearby = NEARBY_POSTS.some((post) => !input.requested.includes(post.id) && post.distanceM <= input.radius);
    if (anyNearby) return { cards, mode: "empty-category", skippedCount };
  }
  return { cards, mode: "caught-up", skippedCount };
}
