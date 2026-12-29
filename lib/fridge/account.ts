import { radiusLabel, type Radius } from "./nearby";

export const SAMPLE_PHOTO = "/fridge/snap.jpg";

export type AccountUser = {
  name: string;
  initials: string;
  memberSince: string;
  phone: string;
  phoneVerified: boolean;
  phoneMasked: string;
  photoAdded: boolean;
  photoSrc?: string;
};

export type PickupAddress = {
  street: string;
  apartment: string;
  district: string;
  note: string;
};

export const SHOPPING_WINDOWS = ["morning", "afternoon", "evening"] as const;
export type ShoppingWindow = (typeof SHOPPING_WINDOWS)[number];

export type AccountSettings = {
  digestOn: boolean;
  digestTime: string;
  newPostsOn: boolean;
  requestsOn: boolean;
  supermarketOn: boolean;
  shoppingDay: string;
  shoppingWindow: ShoppingWindow;
  notificationsOn: boolean;
  radius: Radius;
};

export const WINDOW_RANGE: Record<ShoppingWindow, string> = {
  morning: "8:00 am to 12:00 pm",
  afternoon: "12:00 to 6:00 pm",
  evening: "6:00 to 10:00 pm",
};

export function shoppingPhrase(day: string, windowId: ShoppingWindow): string {
  return `${day}, ${WINDOW_RANGE[windowId]}`;
}

export function shoppingLine(settings: AccountSettings): string {
  return shoppingPhrase(settings.shoppingDay, settings.shoppingWindow);
}

export type PointStatus = "pending" | "confirmed" | "reported";

export type PointEntry = {
  id: string;
  title: string;
  neighbor: string;
  when: string;
  status: PointStatus;
  points: number;
  threadId?: string;
};

export function seedUser(): AccountUser {
  return {
    name: "Lucía Torres",
    initials: "LT",
    memberSince: "Sep 2026",
    phone: "+51 987 654 321",
    phoneVerified: true,
    phoneMasked: "+51 987 ••• 321",
    photoAdded: true,
  };
}

export function seedAddress(): PickupAddress {
  return {
    street: "Jr. Huiracocha 1240",
    apartment: "Apt 402",
    district: "Magdalena",
    note: "Ring 402. The doorman can receive it.",
  };
}

export function seedSettings(): AccountSettings {
  return {
    digestOn: true,
    digestTime: "7:00 pm",
    newPostsOn: true,
    requestsOn: true,
    supermarketOn: false,
    shoppingDay: "Saturday",
    shoppingWindow: "morning",
    notificationsOn: true,
    radius: 1000,
  };
}

export function seedPoints(): PointEntry[] {
  return [
    { id: "yogurt", title: "Plain yogurt 1 L", neighbor: "Carla", when: "Handed over today", status: "pending", points: 0, threadId: "yogurt" },
    { id: "mandarins", title: "Mandarins 1 kg", neighbor: "Diego", when: "Sat 3 Oct", status: "confirmed", points: 10 },
    { id: "pan", title: "Pan de yema × 4", neighbor: "Carla", when: "Wed 30 Sep", status: "confirmed", points: 10 },
    { id: "lettuce", title: "Lettuce", neighbor: "Rosa", when: "Mon 28 Sep", status: "confirmed", points: 10 },
    { id: "tomatoes", title: "Tomatoes × 3", neighbor: "Jorge", when: "Fri 25 Sep", status: "reported", points: 0 },
  ];
}

export function isVerified(user: AccountUser): boolean {
  return user.phoneVerified && user.photoAdded;
}

export function verificationLine(user: AccountUser): string {
  return isVerified(user) ? "Phone and photo added" : "Photo missing";
}

export function addressSummary(address: PickupAddress): string {
  return `${address.street}, ${address.apartment}`;
}

export function pickupLine(address: PickupAddress): string {
  const place = `${address.street}, ${address.apartment}`;
  return address.note ? `${place}. ${address.note}` : place;
}

export function addressReady(address: PickupAddress): boolean {
  return Boolean(address.street.trim() && address.apartment.trim() && address.district.trim());
}

export function trimAddress(address: PickupAddress): PickupAddress {
  return {
    street: address.street.trim(),
    apartment: address.apartment.trim(),
    district: address.district.trim(),
    note: address.note.trim(),
  };
}

export function notificationsLine(settings: AccountSettings): string {
  if (!settings.notificationsOn) {
    const digest = settings.digestOn ? `Digest in the app at ${settings.digestTime}` : "Digest off";
    return `Notifications off · ${digest}`;
  }
  const digest = settings.digestOn ? `Digest at ${settings.digestTime}` : "Digest off";
  const posts = settings.newPostsOn ? "New posts on" : "New posts off";
  return `${digest} · ${posts}`;
}

export function newPostsDescription(settings: AccountSettings): string {
  return `Up to 3 a day, within your ${radiusLabel(settings.radius)} radius.`;
}

export function pointsBalance(entries: PointEntry[]): number {
  return entries.reduce((sum, entry) => (entry.status === "confirmed" ? sum + entry.points : sum), 0);
}

export function confirmedHandoffs(entries: PointEntry[]): number {
  return entries.filter((entry) => entry.status === "confirmed").length;
}

export function handoffSentence(count: number): string {
  const noun = count === 1 ? "handoff" : "handoffs";
  return `From ${count} confirmed ${noun}. Points can't be exchanged for money.`;
}

export function pendingPoints(entries: PointEntry[]): PointEntry[] {
  return entries.filter((entry) => entry.status === "pending");
}

export function historyPoints(entries: PointEntry[]): PointEntry[] {
  return entries.filter((entry) => entry.status !== "pending");
}

export function pointMeta(entry: PointEntry): string {
  if (entry.status === "pending") return "Pending";
  if (entry.status === "reported") return "0";
  return `+${entry.points}`;
}

export function pointSupport(entry: PointEntry): string {
  const base = `${entry.neighbor} · ${entry.when}`;
  return entry.status === "reported" ? `${base} · Reported` : base;
}

export function settlePoint(entries: PointEntry[], threadId: string): PointEntry[] {
  const index = entries.findIndex((entry) => entry.threadId === threadId && entry.status === "pending");
  if (index < 0) return entries;
  const done: PointEntry = { ...entries[index], status: "confirmed", points: 10 };
  const rest = entries.filter((_, item) => item !== index);
  const pending = rest.filter((entry) => entry.status === "pending");
  const history = rest.filter((entry) => entry.status !== "pending");
  return [...pending, done, ...history];
}

export function privacyBody(district: string): string {
  return `Everyone else sees an approximate distance, like "~300 m · ${district}".`;
}

export function fieldError(field: "street" | "apartment" | "district"): string {
  if (field === "street") return "Enter the street and number.";
  if (field === "apartment") return "Enter the apartment, floor, or building.";
  return "Enter the district.";
}
