"use client";

import { createContext, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import {
  armRemind,
  awardHandoff,
  cancelPickup,
  clearUnread,
  confirmReceived,
  deliver,
  ensureReceiverThread,
  markWaiting,
  neighborReply,
  offerNext,
  releasePending,
  removePost,
  replyDelay,
  retryFailed,
  withRemind,
} from "./chat-actions";
import { seedThreads, type Thread } from "./chat";
import { cloneItems } from "./catalog";
import type { FridgeItem } from "./logic";
import {
  pickupLine,
  SAMPLE_PHOTO,
  seedAddress,
  seedPoints,
  seedSettings,
  seedUser,
  settlePoint,
  type AccountSettings,
  type AccountUser,
  type PickupAddress,
  type PointEntry,
} from "./account";
import { districtName, emptyDraft, initialsOf, maskPeru, peruValid, type SignupDraft } from "./signup";
import { findPost, type Radius } from "./nearby";
import {
  acceptNotification,
  acceptedRequestDraft,
  handoffDraft,
  hasUnread,
  incomingRequestDraft,
  pickupDraft,
  REQUEST_AFTER_MS,
  seedNotifications,
  takenDraft,
  type AppNotification,
  type NotificationDraft,
  type NotificationNotice,
} from "./notifications";
import type { FoodRequest } from "./sharing";

const ACCEPT_AFTER_MS = 3000;

type NoticeTone = "Info" | "Success" | "Warning" | "Error";

type FridgeStore = {
  items: FridgeItem[];
  notice: string | null;
  noticeTone: NoticeTone;
  removedSharing: string[];
  requests: FoodRequest[];
  cancelled: string[];
  threads: Thread[];
  user: AccountUser;
  address: PickupAddress;
  settings: AccountSettings;
  points: PointEntry[];
  onboardingDone: boolean;
  draft: SignupDraft;
  save: (id: string, patch: Partial<FridgeItem>) => void;
  remove: (id: string) => void;
  removeSharing: (id: string) => void;
  add: (next: FridgeItem[]) => void;
  setNotice: (notice: string | null, tone?: NoticeTone) => void;
  sendRequest: (request: FoodRequest) => void;
  cancelRequest: (id: string) => void;
  sendChat: (id: string, text: string, queued: boolean) => void;
  retryChat: (id: string, messageId: string) => void;
  flushChat: (id: string) => void;
  markHanded: (id: string) => void;
  remindNeighbor: (id: string) => void;
  offerToNext: (id: string) => void;
  removeChatPost: (id: string) => void;
  cancelChat: (id: string) => void;
  confirmChat: (id: string) => void;
  clearChatUnread: (id: string) => void;
  noteLeftChat: (id: string) => void;
  saveAddress: (next: PickupAddress) => void;
  patchSettings: (patch: Partial<AccountSettings>) => void;
  patchDraft: (patch: Partial<SignupDraft>) => void;
  finishSignup: () => void;
  loginReturning: (phone: string) => void;
  setRadius: (radius: Radius) => void;
  addProfilePhoto: () => void;
  notifications: AppNotification[];
  notificationNotice: NotificationNotice | null;
  unreadNotifications: boolean;
  addNotification: (draft: NotificationDraft) => void;
  markNotificationsRead: () => void;
  dismissNotificationNotice: () => void;
  showNotificationNotice: (notice: NotificationNotice) => void;
  publishPost: (id: string, patch: Partial<FridgeItem>) => void;
};

const FridgeContext = createContext<FridgeStore | null>(null);

function later(run: () => void) {
  window.setTimeout(run, replyDelay());
}

export function FridgeProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<FridgeItem[]>(cloneItems);
  const [notice, setNoticeText] = useState<string | null>(null);
  const [noticeTone, setNoticeTone] = useState<NoticeTone>("Success");
  const [removedSharing, setRemovedSharing] = useState<string[]>([]);
  const [requests, setRequests] = useState<FoodRequest[]>([]);
  const [cancelled, setCancelled] = useState<string[]>([]);
  const [threads, setThreads] = useState<Thread[]>(seedThreads);
  const [user, setUser] = useState<AccountUser>(seedUser);
  const [address, setAddress] = useState<PickupAddress>(seedAddress);
  const [settings, setSettings] = useState<AccountSettings>(seedSettings);
  const [points, setPoints] = useState<PointEntry[]>(seedPoints);
  const [onboardingDone, setOnboardingDone] = useState(true);
  const [draft, setDraft] = useState<SignupDraft>(emptyDraft);
  const [notifications, setNotifications] = useState<AppNotification[]>(seedNotifications);
  const [notificationNotice, setNotificationNotice] = useState<NotificationNotice | null>(null);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const threadsRef = useRef(threads);
  threadsRef.current = threads;
  const addRef = useRef<(draft: NotificationDraft) => void>(() => {});

  const store = useMemo<FridgeStore>(() => {
    const replySoon = (id: string) => {
      later(() => setThreads((current) => neighborReply(current, id)));
    };
    const addNotification = (draftNotice: NotificationDraft) => {
      let notice: NotificationNotice | null = null;
      setNotifications((current) => {
        const result = acceptNotification(current, settingsRef.current, draftNotice);
        notice = result.notice;
        return result.notifications;
      });
      queueMicrotask(() => {
        if (notice) setNotificationNotice(notice);
      });
    };
    addRef.current = addNotification;
    const hideGetting = (id: string) => {
      const thread = threads.find((item) => item.id === id);
      if (thread?.role !== "receiver") return;
      setCancelled((current) => (current.includes(thread.sharingId) ? current : [...current, thread.sharingId]));
    };
    return {
      items,
      notice,
      noticeTone,
      removedSharing,
      requests,
      cancelled,
      threads,
      user,
      address,
      settings,
      points,
      onboardingDone,
      draft,
      save: (id, patch) => {
        setItems((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)));
      },
      remove: (id) => {
        setItems((current) => current.filter((item) => item.id !== id));
      },
      removeSharing: (id) => {
        setRemovedSharing((current) => (current.includes(id) ? current : [...current, id]));
      },
      add: (next) => {
        setItems((current) => [...current, ...next]);
      },
      setNotice: (next, tone = "Success") => {
        setNoticeText(next);
        if (next) setNoticeTone(tone);
      },
      sendRequest: (request) => {
        setCancelled((current) => current.filter((id) => id !== request.id));
        setRequests((current) => [...current.filter((item) => item.id !== request.id), { ...request, status: "sent" }]);
        window.setTimeout(() => {
          setRequests((current) => current.map((item) => (item.id === request.id && item.status === "sent" ? { ...item, status: "accepted" } : item)));
          setThreads((current) => ensureReceiverThread(current, request, findPost(request.id)?.area ?? "Nearby"));
          addRef.current(acceptedRequestDraft(request.giver, request.name, request.window, request.chatId));
        }, ACCEPT_AFTER_MS);
      },
      cancelRequest: (id) => {
        setRequests((current) => current.filter((item) => item.id !== id));
        setCancelled((current) => (current.includes(id) ? current : [...current, id]));
      },
      sendChat: (id, text, queued) => {
        const before = threads.find((thread) => thread.id === id);
        const next = deliver(threads, id, text, queued);
        const after = next.find((thread) => thread.id === id);
        setThreads(next);
        if (before && after && before.phase !== "pickup" && after.phase === "pickup" && after.role === "receiver") {
          addRef.current(pickupDraft(after.shortName, after.neighbor, id));
        }
        if (!queued) replySoon(id);
      },
      retryChat: (id, messageId) => {
        let retried = false;
        setThreads((current) => {
          const result = retryFailed(current, id, messageId);
          retried = result.retried;
          return result.threads;
        });
        if (retried) replySoon(id);
      },
      flushChat: (id) => {
        let released = false;
        setThreads((current) => {
          const result = releasePending(current, id);
          released = result.released;
          return result.threads;
        });
        if (released) replySoon(id);
      },
      markHanded: (id) => {
        const itemId = threads.find((thread) => thread.id === id)?.fridgeItemId;
        setThreads((current) => markWaiting(current, id));
        if (itemId) setItems((current) => current.filter((item) => item.id !== itemId));
      },
      remindNeighbor: (id) => {
        setThreads((current) => withRemind(current, id));
        later(() => {
          const current = threadsRef.current;
          const next = awardHandoff(current, id);
          const before = current.find((thread) => thread.id === id);
          const after = next.find((thread) => thread.id === id);
          setThreads(next);
          if (!after?.awarded || before?.awarded) return;
          setPoints((pointsNow) => settlePoint(pointsNow, id));
          addRef.current(handoffDraft(after.neighbor, after.shortName));
        });
      },
      offerToNext: (id) => {
        const thread = threads.find((item) => item.id === id);
        setThreads((current) => offerNext(current, id));
        if (thread?.role === "receiver") addRef.current(takenDraft(thread.shortName, thread.sharingId));
      },
      removeChatPost: (id) => {
        const thread = threads.find((item) => item.id === id);
        setThreads((current) => removePost(current, id));
        if (thread?.sharingId) setRemovedSharing((current) => (current.includes(thread.sharingId) ? current : [...current, thread.sharingId]));
        if (thread?.role === "receiver") addRef.current(takenDraft(thread.shortName, thread.sharingId));
      },
      cancelChat: (id) => {
        hideGetting(id);
        setThreads((current) => cancelPickup(current, id));
      },
      confirmChat: (id) => {
        hideGetting(id);
        setThreads((current) => confirmReceived(current, id));
      },
      clearChatUnread: (id) => {
        setThreads((current) => clearUnread(current, id));
      },
      noteLeftChat: (id) => {
        setThreads((current) => armRemind(current, id));
      },
      saveAddress: (next) => {
        setAddress(next);
        const line = pickupLine(next);
        setThreads((current) => current.map((thread) => (thread.role === "giver" ? { ...thread, address: line } : thread)));
      },
      patchSettings: (patch) => {
        setSettings((current) => ({ ...current, ...patch }));
      },
      patchDraft: (patch) => {
        setDraft((current) => ({ ...current, ...patch }));
      },
      finishSignup: () => {
        const name = draft.name.trim();
        const district = districtName(draft);
        if (!name || !district || !draft.dayId || !draft.windowId) return;
        setUser((current) => ({ ...current, name, initials: initialsOf(name) }));
        setAddress((current) => ({ ...current, district }));
        setSettings((current) => ({
          ...current,
          shoppingDay: draft.dayId ?? current.shoppingDay,
          shoppingWindow: draft.windowId ?? current.shoppingWindow,
          digestOn: true, // Declining push still leaves the in-app digest on.
          digestTime: draft.digestTime,
          radius: draft.radius,
          newPostsOn: draft.alertsOn,
          notificationsOn: draft.notificationsOn,
          supermarketOn: draft.supermarketOn,
        }));
        setItems([]);
        setOnboardingDone(true);
      },
      loginReturning: (phone) => {
        const next = peruValid(phone) ? phone : seedUser().phone;
        setUser({ ...seedUser(), phone: next, phoneMasked: maskPeru(next), phoneVerified: true });
        setAddress(seedAddress());
        setSettings(seedSettings());
        setItems(cloneItems());
        setOnboardingDone(true);
      },
      setRadius: (radius) => {
        setSettings((current) => ({ ...current, radius }));
      },
      addProfilePhoto: () => {
        setUser((current) => ({ ...current, photoAdded: true, photoSrc: SAMPLE_PHOTO }));
        setNoticeText("You're verified");
        setNoticeTone("Success");
      },
      notifications,
      notificationNotice,
      unreadNotifications: hasUnread(notifications),
      addNotification,
      markNotificationsRead: () => {
        setNotifications((current) => current.map((item) => (item.read ? item : { ...item, read: true })));
      },
      dismissNotificationNotice: () => setNotificationNotice(null),
      showNotificationNotice: (next) => setNotificationNotice(next),
      publishPost: (id, patch) => {
        const currentItem = items.find((item) => item.id === id);
        const first = !currentItem?.postId;
        const name = currentItem?.name ?? "item";
        const postId = typeof patch.postId === "string" ? patch.postId : id;
        const windowLabel = patch.offerWindows?.[0] ?? "Today";
        setItems((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)));
        if (!first) return;
        window.setTimeout(() => addRef.current(incomingRequestDraft(name, postId, windowLabel)), REQUEST_AFTER_MS);
      },
    };
  }, [items, notice, noticeTone, removedSharing, requests, cancelled, threads, user, address, settings, points, onboardingDone, draft, notifications, notificationNotice]);

  return <FridgeContext.Provider value={store}>{children}</FridgeContext.Provider>;
}

export function useFridge(): FridgeStore {
  const store = useContext(FridgeContext);
  if (!store) throw new Error("useFridge must be used inside FridgeProvider");
  return store;
}
