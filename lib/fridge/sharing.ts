import { categoryUseBy, TODAY, type Category, type FoodForm, type FridgeItem } from "./logic";

export type SharingRow = {
  id: string;
  name: string;
  detail: string;
  status: string;
  image: string;
  href: string;
  quantity: string;
  category: Category;
  form: FoodForm;
};

export const GIVING: SharingRow[] = [
  {
    id: "yogurt",
    name: "Plain yogurt 1 L (sealed)",
    detail: "Posted today · within 1 km",
    status: "3 requests · Choose who gets it",
    image: "/fridge/yogurt.jpg",
    href: "/my-post/yogurt",
    quantity: "1 L",
    category: "Dairy",
    form: "packaged",
  },
];

export const GETTING: SharingRow[] = [
  {
    id: "pan-de-yema",
    name: "Pan de yema × 6",
    detail: "From Rosa",
    status: "Accepted · Today 7:30 pm",
    image: "/fridge/nearby-bread.jpg",
    href: "/chat/pan-de-yema",
    quantity: "6",
    category: "Bakery",
    form: "bread",
  },
];

export function sharingAsFridgeItem(row: SharingRow): FridgeItem {
  return {
    id: row.id,
    name: row.name,
    quantity: row.quantity,
    category: row.category,
    form: row.form,
    addedAt: TODAY,
    opened: false,
    estimatedDate: categoryUseBy(row.category, false),
    image: row.image,
  };
}

export type FoodRequest = {
  id: string;
  name: string;
  giver: string;
  image: string;
  window: string;
  status: "sent" | "accepted";
  chatId: string;
  quantity: string;
  category: Category;
  form: FoodForm;
};

export function requestRow(request: FoodRequest): SharingRow {
  const accepted = request.status === "accepted";
  return {
    id: request.id,
    name: request.name,
    detail: `From ${request.giver}`,
    status: accepted ? `Accepted · ${request.window}` : `Sent · ${request.window}`,
    image: request.image,
    href: accepted ? `/chat/${request.chatId}` : `/post/${request.id}`,
    quantity: request.quantity,
    category: request.category,
    form: request.form,
  };
}

export function postedGiving(items: FridgeItem[]): SharingRow[] {
  const seeded = new Set(GIVING.map((row) => row.id));
  return items.flatMap((item) => {
    if (!item.postId || seeded.has(item.id)) return [];
    return [{
      id: item.id,
      name: item.name,
      detail: "Posted today · within 1 km",
      status: "No requests yet",
      image: item.image ?? "",
      href: `/my-post/${item.postId}`,
      quantity: item.quantity,
      category: item.category,
      form: item.form,
    }];
  });
}

export function visibleSharing(removed: string[], extra: SharingRow[] = [], cancelled: string[] = [], posted: SharingRow[] = []) {
  const hidden = new Set(removed);
  const dropped = new Set(cancelled);
  const giving = [...GIVING.filter((row) => !hidden.has(row.id)), ...posted.filter((row) => !hidden.has(row.id))];
  const getting = [
    ...GETTING.filter((row) => !hidden.has(row.id) && !dropped.has(row.id)),
    ...extra.filter((row) => !hidden.has(row.id)),
  ];
  return { giving, getting, count: giving.length + getting.length };
}

export function requestedIds(extra: { id: string }[], cancelled: string[]): string[] {
  const dropped = new Set(cancelled);
  return [...new Set([...GETTING.filter((row) => !dropped.has(row.id)).map((row) => row.id), ...extra.map((row) => row.id)])];
}

export function sharingLabel(count: number): string {
  return count > 0 ? `Sharing (${count})` : "Sharing";
}
