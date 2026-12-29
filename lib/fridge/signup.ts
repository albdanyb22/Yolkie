import { WINDOW_RANGE, type ShoppingWindow } from "./account";
import type { Radius } from "./nearby";

export const SIGNUP_STEPS = 6;
export const CODE_LENGTH = 6;
export const RESEND_SECONDS = 24;
export const NAME_LIMIT = 30;
const REJECTED_CODE = "000000";

export const DISTRICTS = [
  { id: "magdalena", label: "Magdalena" },
  { id: "san-miguel", label: "San Miguel" },
  { id: "jesus-maria", label: "Jesús María" },
  { id: "surco", label: "Surco" },
  { id: "other", label: "Another district" },
] as const;

export const SHOPPING_DAYS = [
  { id: "Monday", short: "M" },
  { id: "Tuesday", short: "T" },
  { id: "Wednesday", short: "W" },
  { id: "Thursday", short: "T" },
  { id: "Friday", short: "F" },
  { id: "Saturday", short: "S" },
  { id: "Sunday", short: "S" },
] as const;

export const SHOPPING_SLOTS = [
  { id: "morning", label: "Morning", support: WINDOW_RANGE.morning },
  { id: "afternoon", label: "Afternoon", support: WINDOW_RANGE.afternoon },
  { id: "evening", label: "Evening", support: WINDOW_RANGE.evening },
] as const;

export const DIGEST_TIMES = [
  { id: "7:00 am", label: "7:00 am", support: "Before breakfast" },
  { id: "12:00 pm", label: "12:00 pm", support: "Around lunch" },
  { id: "7:00 pm", label: "7:00 pm", support: "Before dinner · Recommended" },
  { id: "9:00 pm", label: "9:00 pm", support: "Planning for tomorrow" },
] as const;

export const RADIUS_OPTIONS = [
  { id: 500 as Radius, label: "500 m", support: "About a 6 min walk" },
  { id: 1000 as Radius, label: "1 km", support: "About a 12 min walk · Recommended" },
  { id: 2000 as Radius, label: "2 km", support: "About a 25 min walk" },
] as const;

export type SignupDraft = {
  name: string;
  districtId: (typeof DISTRICTS)[number]["id"] | null;
  districtOther: string;
  dayId: (typeof SHOPPING_DAYS)[number]["id"] | null;
  windowId: ShoppingWindow | null;
  digestTime: string;
  radius: Radius;
  alertsOn: boolean;
  notificationsOn: boolean;
  supermarketOn: boolean;
  phone: string;
};

export function emptyDraft(): SignupDraft {
  return {
    name: "",
    districtId: null,
    districtOther: "",
    dayId: null,
    windowId: null,
    digestTime: "7:00 pm",
    radius: 1000,
    alertsOn: true,
    notificationsOn: false,
    supermarketOn: false,
    phone: "",
  };
}

export function initialsOf(name: string): string {
  const letters = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "");
  return letters.join("") || "Y";
}

export function nameReady(name: string): boolean {
  return name.trim().length > 0;
}

export function clipName(value: string): string {
  return value.slice(0, NAME_LIMIT);
}

export function peruDigits(value: string): string {
  const digits = value.replace(/\D/g, "");
  const local = digits.startsWith("51") ? digits.slice(2) : digits;
  return local.slice(0, 9);
}

export function formatPeru(value: string): string {
  const local = peruDigits(value);
  const parts = [local.slice(0, 3), local.slice(3, 6), local.slice(6, 9)].filter(Boolean);
  return parts.length ? `+51 ${parts.join(" ")}` : "+51 ";
}

export function peruValid(value: string): boolean {
  return peruDigits(value).length === 9;
}

export function maskPeru(value: string): string {
  const digits = peruDigits(value);
  if (digits.length < 9) return formatPeru(value);
  return `+51 ${digits.slice(0, 3)} ••• ${digits.slice(6)}`;
}

export function districtName(draft: SignupDraft): string {
  if (draft.districtId === "other") return draft.districtOther.trim();
  return DISTRICTS.find((item) => item.id === draft.districtId)?.label ?? "";
}

export function districtReady(draft: SignupDraft): boolean {
  return districtName(draft).length > 0;
}

export function shoppingReady(draft: SignupDraft): boolean {
  return Boolean(draft.dayId && draft.windowId);
}

export function codeDigits(value: string): string {
  return value.replace(/\D/g, "").slice(0, CODE_LENGTH);
}

export function codeRejected(code: string): boolean {
  return code === REJECTED_CODE;
}

export function nearbySummary(radius: Radius, alertsOn: boolean): string {
  const distance = radius < 1000 ? `${radius} m` : `${radius / 1000} km`;
  return `${distance} · alerts ${alertsOn ? "on" : "off"}`;
}

export function letterFor(index: number): string {
  return String.fromCharCode(65 + index);
}
