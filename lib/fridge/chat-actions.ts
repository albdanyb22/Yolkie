import { isClosed, type ChatMessage, type Thread } from "./chat";

const REPLY_MS = 2000;
let sequence = 0;

export function ensureReceiverThread(
  threads: Thread[],
  request: { id: string; name: string; giver: string; image: string; window: string; chatId: string; handoffs?: number },
  area: string,
): Thread[] {
  if (threads.some((thread) => thread.id === request.chatId)) return threads;
  const acceptedLine = `${request.giver} accepted your request.`;
  return [
    {
      id: request.chatId,
      item: request.name,
      shortName: request.name,
      image: request.image,
      neighbor: request.giver,
      handoffs: request.handoffs ?? 1,
      role: "receiver",
      address: area,
      window: request.window,
      phase: "accepted",
      unread: 1,
      messages: [{ id: `${request.chatId}-accepted`, author: "system", text: acceptedLine }],
      listTime: clock(),
      listDetail: `${request.giver} · Picking up ${request.window}`,
      sharingId: request.id,
      awarded: false,
      returnRemind: false,
      hasNext: false,
      acceptedLine,
      replyLine: "See you soon.",
    },
    ...threads,
  ];
}

export function replyDelay(): number {
  return REPLY_MS;
}

function nextMessageId(): string {
  sequence += 1;
  return `msg-${sequence}`;
}

function clock(): string {
  return new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(new Date()).toLowerCase();
}

function mapThread(threads: Thread[], id: string, update: (thread: Thread) => Thread): Thread[] {
  return threads.map((thread) => (thread.id === id ? update(thread) : thread));
}

function add(thread: Thread, author: ChatMessage["author"], text: string, extra?: Partial<ChatMessage>): Thread {
  const pending = extra?.pending;
  const failed = extra?.failed;
  const time = pending || failed || author === "system" ? undefined : clock();
  return {
    ...thread,
    listTime: time ?? thread.listTime,
    messages: [...thread.messages, { id: nextMessageId(), author, text, time, pending, failed }],
  };
}

export function deliver(threads: Thread[], id: string, text: string, pending: boolean): Thread[] {
  return mapThread(threads, id, (thread) => {
    if (isClosed(thread.phase)) return thread;
    const arrived = thread.role === "receiver" && text === "I'm downstairs";
    const phase = arrived ? "pickup" : thread.phase === "accepted" ? "active" : thread.phase;
    return { ...add({ ...thread, phase }, "you", text, { pending }), phase };
  });
}

export function neighborReply(threads: Thread[], id: string): Thread[] {
  return mapThread(threads, id, (thread) => {
    if (isClosed(thread.phase)) return thread;
    const last = thread.messages.at(-1);
    if (!last || last.author !== "you" || last.pending || last.failed) return thread;
    return { ...add(thread, "them", thread.replyLine), unread: thread.unread + 1 };
  });
}

export function markWaiting(threads: Thread[], id: string): Thread[] {
  return mapThread(threads, id, (thread) => {
    if (isClosed(thread.phase)) return thread;
    const text = `Waiting for ${thread.neighbor} to confirm.`;
    const next = thread.messages.some((message) => message.text === text) ? thread : add(thread, "system", text);
    return { ...next, phase: "waiting", returnRemind: false };
  });
}

export function armRemind(threads: Thread[], id: string): Thread[] {
  return mapThread(threads, id, (thread) => (thread.phase === "waiting" ? { ...thread, returnRemind: true } : thread));
}

export function withRemind(threads: Thread[], id: string): Thread[] {
  return mapThread(threads, id, (thread) => {
    if (isClosed(thread.phase)) return thread;
    const waiting = thread.phase === "waiting" ? thread : { ...thread, phase: "waiting" as const };
    return { ...add(waiting, "you", `Just checking in. Can you still pick up the ${thread.shortName}?`), returnRemind: false };
  });
}

export function awardHandoff(threads: Thread[], id: string): Thread[] {
  return mapThread(threads, id, (thread) => {
    if (thread.phase !== "waiting" || thread.awarded || thread.role !== "giver") return thread;
    const next = add(thread, "system", "Pickup confirmed.");
    return { ...next, phase: "awarded", awarded: true, listDetail: `${thread.neighbor} · Picked up` };
  });
}

export function offerNext(threads: Thread[], id: string): Thread[] {
  return mapThread(threads, id, (thread) => {
    if (isClosed(thread.phase)) return thread;
    const who = thread.nextNeighbor ?? "the next neighbor";
    const next = add(thread, "system", `Offered to ${who}. We'll open a new chat when he picks a time.`);
    return { ...next, phase: "offered", listDetail: `${who} · Offered` };
  });
}

export function removePost(threads: Thread[], id: string): Thread[] {
  return mapThread(threads, id, (thread) => {
    if (isClosed(thread.phase)) return thread;
    const next = add(thread, "system", "You removed this post.");
    return { ...next, phase: "removed", listDetail: `${thread.neighbor} · Removed` };
  });
}

export function cancelPickup(threads: Thread[], id: string): Thread[] {
  return mapThread(threads, id, (thread) => {
    if (isClosed(thread.phase)) return thread;
    const next = add(thread, "system", `You cancelled this pickup. ${thread.neighbor} has been told.`);
    return { ...next, phase: "cancelled", listDetail: `${thread.neighbor} · Cancelled` };
  });
}

export function confirmReceived(threads: Thread[], id: string): Thread[] {
  return mapThread(threads, id, (thread) => {
    if (isClosed(thread.phase) || thread.role !== "receiver") return thread;
    const next = add(thread, "system", "Pickup confirmed. This chat is now read-only.");
    return { ...next, phase: "confirmed", listDetail: `${thread.neighbor} · Picked up` };
  });
}

export function clearUnread(threads: Thread[], id: string): Thread[] {
  return mapThread(threads, id, (thread) => (thread.unread === 0 ? thread : { ...thread, unread: 0 }));
}

export function retryFailed(threads: Thread[], id: string, messageId: string): { threads: Thread[]; retried: boolean } {
  let retried = false;
  const next = mapThread(threads, id, (thread) => {
    if (!thread.messages.some((message) => message.id === messageId && message.failed)) return thread;
    retried = true;
    const time = clock();
    return {
      ...thread,
      listTime: time,
      messages: thread.messages.map((message) => (message.id === messageId ? { ...message, failed: false, pending: false, time } : message)),
    };
  });
  return { threads: retried ? next : threads, retried };
}

export function releasePending(threads: Thread[], id: string): { threads: Thread[]; released: boolean } {
  let released = false;
  const next = mapThread(threads, id, (thread) => {
    if (!thread.messages.some((message) => message.pending)) return thread;
    released = true;
    const time = clock();
    return {
      ...thread,
      listTime: time,
      messages: thread.messages.map((message) => (message.pending ? { ...message, pending: false, time } : message)),
    };
  });
  return { threads: released ? next : threads, released };
}
