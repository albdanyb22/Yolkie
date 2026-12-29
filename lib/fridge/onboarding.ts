export const ONBOARDING_STEPS = ["welcome", "plate", "call", "ready"] as const;

export type OnboardingStep = (typeof ONBOARDING_STEPS)[number];

export const BRUNCHES = [
  { id: "huevos", label: "Huevos", photo: "/fridge/eggs.jpg", line: "Soft eggs, and whatever bread is left." },
  { id: "tostadas", label: "Tostadas", photo: "/fridge/toast.jpg", line: "Toast, something green, a little salt." },
  { id: "yogurt", label: "Bowl de yogurt", photo: "/fridge/yogurt.jpg", line: "Yogurt, fruit, and the last of the honey." },
  { id: "skillet", label: "Lo que haya", photo: "/fridge/skillet.jpg", line: "Open the fridge. The table decides." },
] as const;

export const CALLS = [
  { id: "lucia", label: "Lucía", line: "She always says yes to eggs." },
  { id: "ana", label: "Ana", line: "Tell her to bring the good coffee." },
  { id: "mateo", label: "Mateo", line: "He'll come if there's toast." },
  { id: "later", label: "Decide at the table", line: "The call can wait until the pan is hot." },
] as const;

export type BrunchId = (typeof BRUNCHES)[number]["id"];
export type CallId = (typeof CALLS)[number]["id"];

export function brunchById(id: BrunchId) {
  const brunch = BRUNCHES.find((item) => item.id === id);
  if (!brunch) throw new Error(`Unknown brunch: ${id}`);
  return brunch;
}

export function callById(id: CallId) {
  const guest = CALLS.find((item) => item.id === id);
  if (!guest) throw new Error(`Unknown call: ${id}`);
  return guest;
}

export function readyNotice(plate: BrunchId, guest: CallId) {
  const brunch = brunchById(plate);
  const person = callById(guest);
  const call = person.id === "later" ? "Call her when the pan is hot." : `Call ${person.label} when it's ready.`;
  return `${brunch.label} is the table. ${call}`;
}
