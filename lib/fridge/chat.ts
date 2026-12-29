import type { SharingRow } from "./sharing";

export type ChatRole = "giver" | "receiver";
export type ChatPhase = "accepted" | "active" | "waiting" | "pickup" | "awarded" | "offered" | "confirmed" | "cancelled" | "removed" | "closed";
export type ChatDialog = "no-show" | "no-one" | "cancel";

export type ChatMessage = {
  id: string;
  author: "you" | "them" | "system";
  text: string;
  time?: string;
  failed?: boolean;
  pending?: boolean;
};

export type Thread = {
  id: string;
  item: string;
  shortName: string;
  image: string;
  neighbor: string;
  handoffs: number;
  role: ChatRole;
  address: string;
  window: string;
  phase: ChatPhase;
  unread: number;
  messages: ChatMessage[];
  listTime: string;
  listDetail: string;
  sharingId: string;
  fridgeItemId?: string;
  awarded: boolean;
  returnRemind: boolean;
  hasNext: boolean;
  nextNeighbor?: string;
  acceptedLine: string;
  replyLine: string;
};

export type ChatFlags = {
  overflow: boolean;
  dialog: ChatDialog | null;
  sheet: boolean;
  offline: boolean;
  scrolled: boolean;
  keyboard: boolean;
  large: boolean;
  report: "list" | "received" | null;
  toast: boolean;
  address: "full" | "hidden" | "time";
  showAction: boolean;
  showComposer: boolean;
  showRemind: boolean;
  showConfirm: boolean;
  showHandoff: boolean;
  closedFooter: boolean;
  handoffs: boolean;
};

export const REPORT_REASONS = ["It wasn't what the post said", "It was in bad condition", "I'm worried about safety", "Something else"] as const;

const CLOSED = new Set<ChatPhase>(["awarded", "offered", "confirmed", "cancelled", "removed", "closed"]);
const OPEN = new Set<ChatPhase>(["accepted", "active", "waiting", "pickup"]);

export function isClosed(phase: ChatPhase): boolean {
  return CLOSED.has(phase);
}

export function giverReplies(): string[] {
  return ["I'm home", "Ring 402", "Coming down", "Running a bit late"];
}

export function receiverReplies(): string[] {
  return ["On my way", "There in 10 min", "I'm downstairs", "Running a bit late"];
}

export function pointsFor(threads: Thread[]): number {
  const awards = threads.filter((thread) => thread.awarded && thread.role === "giver").length;
  return 30 + awards * 10;
}

export function lastPreview(thread: Thread): string {
  if (thread.phase === "awarded" || thread.phase === "confirmed" || thread.phase === "closed") return "Pickup confirmed.";
  const last = [...thread.messages].reverse().find((message) => message.author !== "system");
  if (!last) return [...thread.messages].reverse().find((message) => message.author === "system")?.text ?? "";
  const name = last.author === "you" ? "You" : thread.neighbor;
  return `${name}: ${last.text}`;
}

export function splitThreads(threads: Thread[]): { active: Thread[]; closed: Thread[] } {
  return {
    active: threads.filter((thread) => !isClosed(thread.phase)),
    closed: threads.filter((thread) => isClosed(thread.phase)),
  };
}

export function applyChatSharing(rows: { giving: SharingRow[]; getting: SharingRow[] }, threads: Thread[]): { giving: SharingRow[]; getting: SharingRow[]; count: number } {
  const giving = rows.giving.flatMap((row) => shapeRow(row, threads));
  const getting = rows.getting.flatMap((row) => shapeRow(row, threads));
  return { giving, getting, count: giving.length + getting.length };
}

function shapeRow(row: SharingRow, threads: Thread[]): SharingRow[] {
  const thread = threads.find((item) => item.sharingId === row.id);
  if (!thread) return [row];
  if (thread.phase === "offered") {
    return [{ ...row, status: `Offered to ${thread.nextNeighbor ?? "the next neighbor"} · Choose who gets it`, href: row.href }];
  }
  if (!OPEN.has(thread.phase)) return [];
  const timed = row.status.startsWith("Accepted") || row.status.startsWith("Sent");
  return [{
    ...row,
    detail: `${thread.neighbor} · ${thread.role === "giver" ? "Giving" : "Getting"}`,
    status: timed ? row.status : "Accepted · Today, 7:30 pm",
    href: `/chat/${thread.id}`,
  }];
}

function line(id: string, author: ChatMessage["author"], text: string, time?: string): ChatMessage {
  return { id, author, text, time };
}

const SEED: Thread[] = [
  {
    id: "pan-de-yema",
    item: "Pan de yema × 6",
    shortName: "pan de yema",
    image: "/fridge/nearby-bread.jpg",
    neighbor: "Rosa",
    handoffs: 12,
    role: "receiver",
    address: "Av. Brasil 3450, Apt 201",
    window: "Today, 7:30 to 9:00 pm",
    phase: "active",
    unread: 1,
    listTime: "7:07 pm",
    listDetail: "Rosa · Picking up today, 7:30 pm",
    sharingId: "pan-de-yema",
    awarded: false,
    returnRemind: false,
    hasNext: true,
    nextNeighbor: "Diego",
    acceptedLine: "Rosa accepted your request.",
    replyLine: "See you soon.",
    messages: [
      line("pan-1", "them", "Hi! The pan de yema is ready. Ring 201 when you get here.", "7:04 pm"),
      line("pan-2", "you", "Thank you, Rosa. I'll be there at 8.", "7:06 pm"),
      line("pan-3", "them", "See you then. I'll meet you at the door.", "7:07 pm"),
    ],
  },
  {
    id: "yogurt",
    item: "Plain yogurt 1 L",
    shortName: "yogurt",
    image: "/fridge/yogurt.jpg",
    neighbor: "Carla",
    handoffs: 5,
    role: "giver",
    address: "Jr. Pumacahua 1230, Apt 402",
    window: "Today, 7:30 to 9:00 pm",
    phase: "active",
    unread: 0,
    listTime: "7:07 pm",
    listDetail: "Carla · Giving today, 7:30 pm",
    sharingId: "yogurt",
    fridgeItemId: "yogurt",
    awarded: false,
    returnRemind: false,
    hasNext: true,
    nextNeighbor: "Diego",
    acceptedLine: "You accepted Carla. She can now see your address.",
    replyLine: "On my way.",
    messages: [
      line("yog-1", "you", "Hi Carla, the yogurt is reserved for you. Ring 402 when you arrive.", "7:04 pm"),
      line("yog-2", "them", "Thanks! I'll be there at 8.", "7:06 pm"),
      line("yog-3", "you", "Sounds good. I'll be home.", "7:07 pm"),
    ],
  },
  {
    id: "mandarins-picked",
    item: "Mandarins 1 kg",
    shortName: "mandarins",
    image: "/fridge/nearby-mandarins.jpg",
    neighbor: "Jorge",
    handoffs: 3,
    role: "receiver",
    address: "",
    window: "Monday",
    phase: "closed",
    unread: 0,
    listTime: "Mon",
    listDetail: "Jorge · Picked up",
    sharingId: "mandarins-picked",
    awarded: false,
    returnRemind: false,
    hasNext: false,
    acceptedLine: "Jorge accepted your request.",
    replyLine: "See you soon.",
    messages: [line("man-1", "system", "Pickup confirmed.")],
  },
];

export function seedThreads(): Thread[] {
  return structuredClone(SEED);
}

export function flagsFrom(thread: Thread): ChatFlags {
  const closed = isClosed(thread.phase);
  const hidden = thread.phase === "cancelled" || thread.phase === "removed";
  return {
    overflow: false,
    dialog: null,
    sheet: false,
    offline: false,
    scrolled: false,
    keyboard: false,
    large: false,
    report: null,
    toast: thread.phase === "confirmed",
    address: hidden ? "hidden" : "full",
    showAction: thread.phase === "confirmed" || !closed,
    showComposer: !closed,
    showRemind: thread.phase === "waiting" && thread.returnRemind,
    showConfirm: thread.phase === "pickup",
    showHandoff: thread.phase === "awarded",
    closedFooter: closed && thread.phase !== "awarded",
    handoffs: true,
  };
}

export function present(live: Thread, state?: string): { thread: Thread; flags: ChatFlags } {
  if (!state) return { thread: live, flags: flagsFrom(live) };
  const script = scripted(live.id, state);
  if (script) return script;
  if (state === "confirm-handoff") {
    const thread = { ...live, phase: "pickup" as const };
    return { thread, flags: { ...flagsFrom(thread), sheet: true } };
  }
  return { thread: live, flags: flagsFrom(live) };
}

function scripted(id: string, state: string): { thread: Thread; flags: ChatFlags } | null {
  const seed = SEED.find((thread) => thread.id === id);
  if (!seed) return null;
  const thread = structuredClone(seed);
  switch (state) {
    case "active":
      return pack(thread);
    case "just-accepted":
      return pack({ ...thread, phase: "accepted", messages: [line("accepted", "system", thread.acceptedLine)] });
    case "overflow":
      return pack(thread, { overflow: true });
    case "waiting":
      return pack(withLine({ ...thread, phase: "waiting" }, "system", `Waiting for ${thread.neighbor} to confirm.`));
    case "waiting-not-confirmed":
      return pack(withLine({ ...thread, phase: "waiting", returnRemind: true }, "system", `${thread.neighbor} hasn't confirmed yet.`));
    case "handoff-confirmed":
      return pack({ ...thread, phase: "awarded", awarded: true });
    case "no-show-dialog":
      return pack(thread, { dialog: "no-show" });
    case "no-show-no-one-waiting":
      return pack(thread, { dialog: "no-one" });
    case "offered-to-diego":
      return pack(withLine({ ...thread, phase: "offered" }, "system", `Offered to ${thread.nextNeighbor ?? "Diego"}. We'll open a new chat when he picks a time.`));
    case "pickup-window-open":
      return pack({ ...thread, phase: "pickup" });
    case "confirm-handoff":
      return pack({ ...thread, phase: "pickup" }, { sheet: true });
    case "confirmed":
      return pack(withLine({ ...thread, phase: "confirmed" }, "system", "Pickup confirmed. This chat is now read-only."));
    case "cancel-dialog":
      return pack(thread, { dialog: "cancel" });
    case "cancelled":
      return pack(withLine({ ...thread, phase: "cancelled" }, "system", `You cancelled this pickup. ${thread.neighbor} has been told.`));
    case "post-removed-by-giver":
      return pack(withLine({ ...thread, phase: "removed" }, "system", `${thread.neighbor} removed this post, so the pickup is cancelled.`));
    case "failed-message":
      return pack(failLast(thread));
    case "closed":
      return pack({ ...thread, phase: "closed", messages: [line("accepted", "system", thread.acceptedLine), ...thread.messages] });
    case "offline":
      return pack(thread, { offline: true });
    case "scrolled-up":
      return pack(rewriteLastYou(thread, "Great, see you then."), { scrolled: true });
    case "keyboard-open":
      return pack(thread, { keyboard: true });
    case "large-text":
      return pack(thread, { large: true, keyboard: true, address: "time", handoffs: false, showAction: false });
    case "report-reason-list":
      return pack(thread, { report: "list" });
    case "report-received":
      return pack(thread, { report: "received" });
    default:
      return null;
  }
}

function pack(thread: Thread, extra: Partial<ChatFlags> = {}): { thread: Thread; flags: ChatFlags } {
  return { thread, flags: { ...flagsFrom(thread), ...extra } };
}

function withLine(thread: Thread, author: ChatMessage["author"], text: string): Thread {
  return { ...thread, messages: [...thread.messages, line(`${author}-extra`, author, text)] };
}

function failLast(thread: Thread): Thread {
  const index = thread.messages.findLastIndex((message) => message.author === "you");
  if (index < 0) return thread;
  const messages = thread.messages.map((message, item) =>
    item === index ? { ...message, text: "I'm downstairs with the yogurt.", failed: true, time: undefined } : message,
  );
  return { ...thread, messages };
}

function rewriteLastYou(thread: Thread, text: string): Thread {
  const index = thread.messages.findLastIndex((message) => message.author === "you");
  if (index < 0) return thread;
  const messages = thread.messages.map((message, item) => (item === index ? { ...message, text } : message));
  return { ...thread, messages };
}
