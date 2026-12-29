import type { AccountSettings } from "./account";
import type { Thread } from "./chat";
import { addDays, daysFromToday, TODAY, type FridgeItem } from "./logic";
import { distanceLabel, findPost, NEARBY_POSTS } from "./nearby";
import { GIVING } from "./sharing";

export const REQUEST_AFTER_MS = 2000;
const MAX_NEW_POSTS = 3;
const KEEP_DAYS = 30;

export const NOTIFICATION_TYPES = [
  "digest",
  "supermarket",
  "request-received",
  "request-accepted",
  "new-post",
  "new-post-group",
  "confirm-pickup",
  "handoff-confirmed",
  "post-taken",
] as const;

export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export type AppNotification = {
  id: string;
  seq: number;
  type: NotificationType;
  title: string;
  supporting: string;
  at: string;
  read: boolean;
  href: string;
  postId?: string;
  chatId?: string;
  itemName?: string;
};

export type NotificationDraft = {
  type: NotificationType;
  title: string;
  supporting: string;
  href: string;
  postId?: string;
  chatId?: string;
  itemName?: string;
  at?: string;
};

export type NotificationNotice = {
  title: string;
  href?: string;
  postId?: string;
  chatId?: string;
};

export type NotificationRow = AppNotification & { sourceIds: string[] };

export type NotificationSection = {
  label: "Today" | "Yesterday" | "Earlier this week";
  rows: NotificationRow[];
};

const SECTION_ORDER: NotificationSection["label"][] = ["Today", "Yesterday", "Earlier this week"];
const GONE_CHAT = new Set(["removed", "cancelled", "closed"]);

let sequence = 0;
let postCursor = 0;

export function seedNotifications(): AppNotification[] {
  return [
    note("seed-digest", "digest", "3 things to use today", "Chicken, queso fresco, spinach", "2026-10-06T19:00:00", false, "/fridge"),
    note("seed-request", "request-received", "Carla wants your Plain yogurt", "Today, 7:30 pm", "2026-10-06T18:41:00", false, "/my-post/yogurt", { postId: "yogurt" }),
    note("seed-accepted", "request-accepted", "Rosa accepted your request", "Pan de yema × 6 · Today 7:30 pm", "2026-10-05T16:20:00", true, "/chat/pan-de-yema", { chatId: "pan-de-yema" }),
    note("seed-nearby", "new-post-group", "3 new posts nearby", "Fresh milk, tomatoes, mandarins", "2026-10-04T11:00:00", true, "/nearby"),
  ];
}

export function hasUnread(list: AppNotification[]): boolean {
  return list.some((item) => !item.read && kept(item.at));
}

export function acceptNotification(
  list: AppNotification[],
  settings: AccountSettings,
  draft: NotificationDraft,
): { notifications: AppNotification[]; notice: NotificationNotice | null } {
  if (!allows(settings, draft.type)) return { notifications: list, notice: null };
  const at = draft.at ?? stampNow();
  if (draft.type === "new-post" && newPostsOnDay(list, at) >= MAX_NEW_POSTS) return { notifications: list, notice: null };
  const item = fromDraft(draft, at);
  const notice = viewingNotifications() ? null : { title: item.title, href: item.href, postId: item.postId, chatId: item.chatId };
  return { notifications: [item, ...list], notice };
}

export function notificationSections(list: AppNotification[], state?: string): NotificationSection[] {
  const source = state === "empty" ? [] : state === "many" ? [...list, ...manyNotifications()] : list;
  const rows = collapse(source.filter((item) => kept(item.at))).sort(byRecent);
  return SECTION_ORDER.flatMap((label) => {
    const inSection = rows.filter((row) => sectionLabel(row.at) === label);
    return inSection.length > 0 ? [{ label, rows: inSection }] : [];
  });
}

export function timeLabel(at: string): string {
  const day = at.slice(0, 10);
  if (day === TODAY) return clockLabel(at);
  if (day === addDays(TODAY, -1)) return "Yesterday";
  return new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(parseStamp(at));
}

export function rowAnnouncement(row: Pick<NotificationRow, "read" | "title" | "supporting">, time: string): string {
  const unread = row.read ? "" : "Unread. ";
  return `${unread}${sentence(row.title)} ${sentence(row.supporting)} ${sentence(time)}`;
}

function sentence(text: string): string {
  return /[.!?]$/.test(text) ? text : `${text}.`;
}

export function destinationFor(
  target: { href: string; postId?: string; chatId?: string },
  items: FridgeItem[],
  threads: Thread[],
): { href: string; missing: boolean } {
  if (target.href.startsWith("/post/") && !findPost(idFrom(target.href, target.postId))) return { href: "/nearby", missing: true };
  if (target.href.startsWith("/my-post/") && !postStillThere(idFrom(target.href, target.postId), items)) return { href: "/nearby", missing: true };
  if (target.href.startsWith("/chat/") && !chatStillOpen(target.chatId ?? idFrom(target.href), threads)) return { href: "/chats", missing: true };
  return { href: target.href, missing: false };
}

export const DEMO_ACTIONS = [
  { id: "digest", label: "Daily digest" },
  { id: "supermarket", label: "Supermarket reminder" },
  { id: "new-post", label: "New post nearby" },
  { id: "request-received", label: "Incoming request" },
  { id: "request-accepted", label: "Request accepted" },
  { id: "confirm-pickup", label: "Pickup confirmed" },
] as const;

export type DemoAction = (typeof DEMO_ACTIONS)[number]["id"];

export function demoDraft(kind: DemoAction): NotificationDraft {
  if (kind === "new-post") return nextNearbyDraft();
  if (kind === "digest") return draft("digest", "3 things to use today", "Chicken, queso fresco, spinach", "/fridge");
  if (kind === "supermarket") return draft("supermarket", "Back from shopping? Snap your fridge", "Keep your list up to date in one photo.", "/fridge");
  if (kind === "request-received") return draft("request-received", "Carla wants your Plain yogurt", "Today, 7:30 pm", "/my-post/yogurt", { postId: "yogurt" });
  if (kind === "request-accepted") return draft("request-accepted", "Rosa accepted your request", "Pan de yema × 6 · Today 7:30 pm", "/chat/pan-de-yema", { chatId: "pan-de-yema" });
  return draft("confirm-pickup", "Did you get the pan de yema?", "Let Rosa know it went well.", "/chat/pan-de-yema?state=confirm-handoff", { chatId: "pan-de-yema" });
}

export function incomingRequestDraft(itemName: string, postId: string, windowLabel: string): NotificationDraft {
  return draft("request-received", `Diego wants your ${itemName}`, windowLabel, `/my-post/${postId}`, { postId });
}

export function acceptedRequestDraft(giver: string, itemName: string, windowLabel: string, chatId: string): NotificationDraft {
  return draft("request-accepted", `${giver} accepted your request`, `${itemName} · ${windowLabel}`, `/chat/${chatId}`, { chatId });
}

export function pickupDraft(itemName: string, neighbor: string, chatId: string): NotificationDraft {
  return draft("confirm-pickup", `Did you get the ${itemName}?`, `Let ${neighbor} know it went well.`, `/chat/${chatId}?state=confirm-handoff`, { chatId });
}

export function handoffDraft(neighbor: string, itemName: string): NotificationDraft {
  return draft("handoff-confirmed", `${neighbor} got your ${itemName}`, "+10 points", "/account/points");
}

export function takenDraft(itemName: string, postId?: string): NotificationDraft {
  return draft("post-taken", `The ${itemName} went to another neighbor`, "Find something else nearby.", "/nearby", { postId });
}

function note(
  id: string,
  type: NotificationType,
  title: string,
  supporting: string,
  at: string,
  read: boolean,
  href: string,
  extra?: Pick<AppNotification, "postId" | "chatId" | "itemName">,
): AppNotification {
  sequence += 1;
  return { id, seq: sequence, type, title, supporting, at, read, href, ...extra };
}

function draft(
  type: NotificationType,
  title: string,
  supporting: string,
  href: string,
  extra?: Pick<NotificationDraft, "postId" | "chatId" | "itemName">,
): NotificationDraft {
  return { type, title, supporting, href, ...extra };
}

function fromDraft(draftItem: NotificationDraft, at: string): AppNotification {
  sequence += 1;
  return {
    id: `${draftItem.type}-${sequence}`,
    seq: sequence,
    type: draftItem.type,
    title: draftItem.title,
    supporting: draftItem.supporting,
    at,
    read: false,
    href: draftItem.href,
    postId: draftItem.postId,
    chatId: draftItem.chatId,
    itemName: draftItem.itemName,
  };
}

function allows(settings: AccountSettings, type: NotificationType): boolean {
  if (type === "digest") return settings.digestOn;
  if (type === "supermarket") return settings.supermarketOn;
  if (type === "new-post" || type === "new-post-group") return settings.newPostsOn;
  return true;
}

function newPostsOnDay(list: AppNotification[], at: string): number {
  const day = at.slice(0, 10);
  return list.filter((item) => item.type === "new-post" && item.at.slice(0, 10) === day).length;
}

function stampNow(): string {
  const now = new Date();
  const hour = String(now.getHours()).padStart(2, "0");
  const minute = String(now.getMinutes()).padStart(2, "0");
  const second = String(now.getSeconds()).padStart(2, "0");
  return `${TODAY}T${hour}:${minute}:${second}`;
}

function viewingNotifications(): boolean {
  return window.location.pathname === "/notifications";
}

function kept(at: string): boolean {
  const age = -daysFromToday(at.slice(0, 10), TODAY);
  return age >= 0 && age <= KEEP_DAYS;
}

function collapse(items: AppNotification[]): NotificationRow[] {
  const posts = items.filter((item) => item.type === "new-post");
  const rest = items.filter((item) => item.type !== "new-post").map(asRow);
  const days = new Map<string, AppNotification[]>();
  posts.forEach((item) => {
    const day = item.at.slice(0, 10);
    days.set(day, [...(days.get(day) ?? []), item]);
  });
  const grouped = [...days.entries()].map(([day, group]) => (group.length < 2 ? asRow(group[0]) : groupRow(day, group)));
  return [...rest, ...grouped];
}

function groupRow(day: string, group: AppNotification[]): NotificationRow {
  const ordered = [...group].sort(byRecent);
  return {
    ...asRow(ordered[0]),
    id: `group-${day}`,
    type: "new-post-group",
    title: `${group.length} new posts nearby`,
    supporting: ordered.map((item) => item.itemName ?? item.title).join(", "),
    at: ordered[0].at,
    read: group.every((item) => item.read),
    href: "/nearby",
    postId: undefined,
    chatId: undefined,
    sourceIds: group.map((item) => item.id),
  };
}

function asRow(item: AppNotification): NotificationRow {
  return { ...item, sourceIds: [item.id] };
}

function byRecent(a: AppNotification, b: AppNotification): number {
  if (a.at === b.at) return b.seq - a.seq;
  return a.at < b.at ? 1 : -1;
}

function sectionLabel(at: string): NotificationSection["label"] {
  const day = at.slice(0, 10);
  if (day === TODAY) return "Today";
  if (day === addDays(TODAY, -1)) return "Yesterday";
  return "Earlier this week";
}

function clockLabel(at: string): string {
  return new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" })
    .format(parseStamp(at))
    .replace(/[\u202f\u00a0]/g, " ")
    .toLowerCase();
}

function parseStamp(at: string): Date {
  const [date, time = "00:00"] = at.split("T");
  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  return new Date(year, month - 1, day, hour, minute);
}

function idFrom(href: string, explicit?: string): string {
  if (explicit) return explicit;
  const [, , id = ""] = href.split("/");
  return id.split("?")[0];
}

function postStillThere(id: string, items: FridgeItem[]): boolean {
  const item = items.find((entry) => entry.id === id);
  if (!item) return false;
  return Boolean(item.postId) || GIVING.some((row) => row.id === id);
}

function chatStillOpen(id: string, threads: Thread[]): boolean {
  const thread = threads.find((item) => item.id === id);
  return Boolean(thread && !GONE_CHAT.has(thread.phase));
}

function nextNearbyDraft(): NotificationDraft {
  const post = NEARBY_POSTS[postCursor % NEARBY_POSTS.length];
  postCursor += 1;
  return draft("new-post", `${post.giver} is sharing ${post.name}`, `${distanceLabel(post.distanceM)} · Use by ${post.useBy}`, `/post/${post.id}`, {
    postId: post.id,
    itemName: post.name,
  });
}

function fixed(
  id: string,
  type: NotificationType,
  title: string,
  supporting: string,
  at: string,
  read: boolean,
  href: string,
  extra?: Pick<AppNotification, "postId" | "chatId" | "itemName">,
): AppNotification {
  return { id, seq: 0, type, title, supporting, at, read, href, ...extra };
}

function manyNotifications(): AppNotification[] {
  const yesterday = addDays(TODAY, -1);
  const earlier = addDays(TODAY, -3);
  const posts = NEARBY_POSTS.slice(0, 3).map((post, index) =>
    fixed(`many-post-${post.id}`, "new-post", `${post.giver} is sharing ${post.name}`, `${distanceLabel(post.distanceM)} · Use by ${post.useBy}`, `${TODAY}T17:${String(10 + index).padStart(2, "0")}:00`, false, `/post/${post.id}`, { postId: post.id, itemName: post.name }),
  );
  const requests = Array.from({ length: 8 }, (_, index) =>
    fixed(`many-request-${index}`, "request-received", `Carla wants your item ${index + 1}`, "Today, 7:30 pm", `${TODAY}T16:${String(index).padStart(2, "0")}:00`, index % 2 === 0, "/my-post/yogurt", { postId: "yogurt" }),
  );
  const accepted = Array.from({ length: 6 }, (_, index) =>
    fixed(`many-accepted-${index}`, "request-accepted", `Rosa accepted your request ${index + 1}`, "Pan de yema × 6 · Today 7:30 pm", `${yesterday}T1${index}:00:00`, true, "/chat/pan-de-yema", { chatId: "pan-de-yema" }),
  );
  const handoffs = Array.from({ length: 8 }, (_, index) =>
    fixed(`many-handoff-${index}`, "handoff-confirmed", `Diego got your item ${index + 1}`, "+10 points", `${earlier}T1${index}:15:00`, true, "/account/points"),
  );
  const expired = fixed("many-old", "digest", "Old digest", "Hidden", `${addDays(TODAY, -40)}T12:00:00`, false, "/fridge");
  return [...posts, ...requests, ...accepted, ...handoffs, expired];
}
