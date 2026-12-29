import { seedRows, type CaptureRow } from "./capture";

/** One place for the simulated phone handoff. Change timings here only. */
export const SNAP = {
  qrMs: 4000,
  connectedMs: 3000,
  receivedMs: 1500,
  readMs: 3000,
  expireMs: 5 * 60 * 1000,
  maxPhotos: 3,
  maxBytes: 10 * 1024 * 1024,
} as const;

const KEY = "yolky-snap-session";
const CODE = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export type SnapPhase = "waiting" | "connected" | "received" | "processing" | "review" | "cancelled" | "expired";

export type SnapFlags = {
  demo: boolean;
  quality: boolean;
  empty: boolean;
  hidden: boolean;
  fail: boolean;
  offline: boolean;
};

export type SnapSession = {
  id: string;
  code: string;
  phase: SnapPhase;
  started: number;
  quality: boolean;
};

export type ArmedSnap = {
  photo: string;
  source: "phone" | "upload";
  flags: SnapFlags;
  photos: number;
  rows: CaptureRow[];
};

const EMPTY_FLAGS: SnapFlags = { demo: false, quality: false, empty: false, hidden: false, fail: false, offline: false };

let armed: ArmedSnap | null = null;
let photoUrl = "/fridge/snap.jpg";

export function flagsFrom(params: URLSearchParams): SnapFlags {
  const snap = params.get("snap");
  return {
    demo: params.get("demo") === "1",
    quality: params.get("quality") === "dark",
    empty: snap === "empty",
    hidden: snap === "hidden",
    fail: snap === "fail",
    offline: snap === "offline",
  };
}

export function emptyFlags(): SnapFlags {
  return EMPTY_FLAGS;
}

function snapCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  return [...bytes].map((value) => CODE[value % CODE.length]).join("");
}

export function readSession(): SnapSession | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as SnapSession) : null;
  } catch {
    return null;
  }
}

export function writeSession(next: SnapSession) {
  localStorage.setItem(KEY, JSON.stringify(next));
  window.dispatchEvent(new Event("yolky-snap"));
}

export function patchSession(phase: SnapPhase) {
  const live = readSession();
  if (!live) return null;
  const next = { ...live, phase };
  writeSession(next);
  return next;
}

export function subscribeSession(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener("yolky-snap", onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener("yolky-snap", onChange);
  };
}

export function startSession(flags: SnapFlags): SnapSession {
  const next: SnapSession = {
    id: crypto.randomUUID(),
    code: snapCode(),
    phase: "waiting",
    started: Date.now(),
    quality: flags.quality,
  };
  writeSession(next);
  return next;
}

export function clearSession() {
  localStorage.removeItem(KEY);
  window.dispatchEvent(new Event("yolky-snap"));
}

export function rememberPhoto(file?: File) {
  if (photoUrl.startsWith("blob:")) URL.revokeObjectURL(photoUrl);
  photoUrl = file ? URL.createObjectURL(file) : "/fridge/snap.jpg";
  return photoUrl;
}

export function snapPhoto() {
  return photoUrl;
}

export function armSnap(next: Omit<ArmedSnap, "rows" | "photos"> & { photos?: number; rows?: CaptureRow[] }) {
  const flags = next.flags.empty ? { ...next.flags, hidden: false } : next.flags;
  armed = {
    photo: next.photo,
    source: next.source,
    flags,
    photos: next.photos ?? 1,
    rows: next.rows ?? (flags.empty ? [] : seedRows()),
  };
  return armed;
}

export function armedSnap() {
  return armed;
}

export function rememberRows(rows: CaptureRow[]) {
  if (!armed) return;
  armed = { ...armed, rows };
}

export function addSnapPhoto(file?: File) {
  if (!armed || armed.photos >= SNAP.maxPhotos) return armed;
  const photo = rememberPhoto(file);
  armed = {
    ...armed,
    photo,
    photos: armed.photos + 1,
    flags: { ...armed.flags, hidden: false, empty: false },
    rows: armed.flags.empty ? seedRows() : [...armed.rows, extraRow(armed.photos)],
  };
  return armed;
}

function extraRow(index: number): CaptureRow {
  return {
    id: `cap-extra-${index}`,
    group: "new",
    name: index === 1 ? "Cucumber" : "Lemons × 2",
    quantity: index === 1 ? "1" : "2",
    category: "Produce",
    form: "whole",
    useBy: "2026-10-18",
    source: "estimated",
    opened: false,
  };
}
