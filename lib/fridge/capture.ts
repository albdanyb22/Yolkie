import { categoryUseBy, formatDay, TODAY, type Category, type FoodForm, type FridgeItem } from "./logic";

export type CaptureGroup = "check" | "missing" | "new" | "kept";
export type DateSource = "package" | "estimated";

export type CaptureBox = { x: number; y: number; w: number; h: number };

export type CaptureRow = {
  id: string;
  group: CaptureGroup;
  name: string;
  quantity: string;
  category: Category;
  form: FoodForm;
  question?: string;
  options?: string[];
  useBy: string;
  source: DateSource;
  marker?: number;
  box?: CaptureBox;
  inventoryId?: string;
  image?: string;
  opened: boolean;
  decision?: "used" | "still" | "confirmed";
  dirty?: boolean;
};

export type CaptureSheet = { kind: "edit" | "check" | "add"; id?: string };

const MODES = [
  "permission",
  "denied",
  "camera",
  "quality-check",
  "processing",
  "review",
  "review-ready",
  "review-hidden-shelves",
  "nothing-detected",
  "offline",
  "gallery",
  "edit-item",
  "check-item",
  "add-missed",
] as const;

export type CaptureMode = (typeof MODES)[number];

export function captureMode(state?: string): CaptureMode {
  return MODES.find((mode) => mode === state) ?? "permission";
}

function cell(index: number): CaptureBox {
  const row = Math.floor(index / 4);
  const col = index % 4;
  if (row === 3) return { x: col * (100 / 3), y: 75, w: 100 / 3, h: 25 };
  return { x: col * 25, y: row * 25, w: 25, h: 25 };
}

function seen(
  index: number,
  row: Omit<CaptureRow, "marker" | "box" | "opened"> & { opened?: boolean },
): CaptureRow {
  return { ...row, opened: row.opened ?? false, marker: index + 1, box: cell(index) };
}

export function seedRows(ready = false): CaptureRow[] {
  const rows: CaptureRow[] = [
    seen(0, { id: "cap-milk", group: "new", name: "Milk 1 L", quantity: "1 L", category: "Dairy", form: "packaged", useBy: "2026-10-16", source: "package" }),
    seen(1, { id: "cap-apples", group: "new", name: "Apples × 6", quantity: "6", category: "Produce", form: "whole", useBy: "2026-10-16", source: "estimated" }),
    seen(2, { id: "cap-tomatoes", group: "new", name: "Tomatoes × 4", quantity: "4", category: "Produce", form: "whole", useBy: "2026-10-10", source: "estimated" }),
    seen(3, { id: "cap-ham", group: "new", name: "Sealed ham 200 g", quantity: "200 g", category: "Meat", form: "packaged", useBy: "2026-10-12", source: "package" }),
    seen(4, { id: "cap-butter", group: "new", name: "Butter 200 g", quantity: "200 g", category: "Dairy", form: "packaged", useBy: "2026-10-31", source: "package" }),
    seen(5, { id: "cap-carrots", group: "new", name: "Carrots × 5", quantity: "5", category: "Produce", form: "whole", useBy: "2026-10-20", source: "estimated" }),
    seen(6, {
      id: "cap-yogurt-check",
      group: "check",
      name: "Yogurt",
      quantity: "1",
      category: "Dairy",
      form: "packaged",
      question: "Greek or plain yogurt?",
      options: ["Greek yogurt", "Plain yogurt", "Something else"],
      useBy: categoryUseBy("Dairy", false),
      source: "estimated",
      image: "/fridge/yogurt.jpg",
    }),
    seen(7, {
      id: "cap-greens",
      group: "check",
      name: "Greens",
      quantity: "1",
      category: "Produce",
      form: "whole",
      question: "Lettuce or cabbage?",
      options: ["Lettuce", "Cabbage", "Something else"],
      useBy: categoryUseBy("Produce", false),
      source: "estimated",
    }),
    seen(8, { id: "chicken", group: "kept", name: "Chicken breast 500 g", quantity: "500 g", category: "Meat", form: "raw-meat", useBy: "2026-10-06", source: "estimated", inventoryId: "chicken", image: "/fridge/chicken.jpg" }),
    seen(9, { id: "queso", group: "kept", name: "Queso fresco 250 g", quantity: "250 g", category: "Dairy", form: "packaged", useBy: "2026-10-06", source: "estimated", inventoryId: "queso", image: "/fridge/queso.jpg", opened: true }),
    seen(10, { id: "spinach", group: "kept", name: "Spinach bunch", quantity: "1 bunch", category: "Produce", form: "whole", useBy: "2026-10-07", source: "estimated", inventoryId: "spinach", image: "/fridge/spinach.jpg" }),
    seen(11, { id: "avocado", group: "kept", name: "Avocado × 3", quantity: "3", category: "Produce", form: "whole", useBy: "2026-10-07", source: "estimated", inventoryId: "avocado", image: "/fridge/avocado.jpg" }),
    seen(12, { id: "yogurt", group: "kept", name: "Plain yogurt 1 L", quantity: "1 L", category: "Dairy", form: "packaged", useBy: "2026-10-08", source: "package", inventoryId: "yogurt", image: "/fridge/yogurt.jpg" }),
    seen(13, { id: "eggs", group: "kept", name: "Eggs × 12", quantity: "12", category: "Dairy", form: "packaged", useBy: "2026-10-10", source: "estimated", inventoryId: "eggs", image: "/fridge/eggs.jpg" }),
    seen(14, { id: "milk", group: "kept", name: "Evaporated milk × 2", quantity: "2", category: "Pantry", form: "packaged", useBy: "2026-11-02", source: "estimated", inventoryId: "milk", image: "/fridge/milk.jpg" }),
    { id: "bread", group: "missing", name: "Sliced bread", quantity: "1", category: "Bakery", form: "bread", useBy: "2026-10-10", source: "estimated", inventoryId: "bread", image: "/fridge/bread.jpg", opened: false },
  ];
  return ready ? rows.map(resolveForPreview) : rows;
}

function resolveForPreview(row: CaptureRow): CaptureRow {
  if (row.group === "check" && row.options) return confirmCheck(row, row.options[0]);
  if (row.group === "missing") return { ...row, decision: "still" };
  return row;
}

export function confirmCheck(row: CaptureRow, choice: string): CaptureRow {
  const name = choice === "Something else" ? "Something else" : choice;
  return {
    ...row,
    group: "new",
    name,
    question: undefined,
    options: undefined,
    decision: "confirmed",
    source: "estimated",
    useBy: categoryUseBy(row.category, row.opened),
  };
}

export function blocksLeft(rows: CaptureRow[]): number {
  return rows.filter((row) => (row.group === "check" && !row.decision) || (row.group === "missing" && !row.decision)).length;
}

export function dateLine(row: CaptureRow): string {
  const source = row.source === "package" ? "From package" : "Estimated";
  return `Use by ${formatDay(row.useBy)} · ${source}`;
}

function itemCount(count: number): string {
  return `${count} ${count === 1 ? "item" : "items"}`;
}

export function captureToast(added: number, used: number): string | null {
  const addedLine = added > 0 ? `Added ${itemCount(added)}` : "";
  const usedLine = used > 0 ? `${used} used up` : "";
  const parts = [addedLine, usedLine].filter(Boolean);
  return parts.length > 0 ? parts.join(" · ") : null;
}

export function toFridgeItem(row: CaptureRow): FridgeItem {
  return {
    id: row.id,
    name: row.name,
    quantity: row.quantity,
    category: row.category,
    form: row.form,
    addedAt: TODAY,
    opened: row.opened,
    openedAt: row.opened ? TODAY : undefined,
    printedDate: !row.opened && row.source === "package" ? row.useBy : undefined,
    estimatedDate: !row.opened && row.source === "estimated" ? row.useBy : undefined,
    image: row.image,
  };
}

export function keptPatch(row: CaptureRow): Partial<FridgeItem> {
  return {
    name: row.name,
    quantity: row.quantity,
    category: row.category,
    opened: row.opened,
    openedAt: row.opened ? TODAY : undefined,
    editedDate: undefined,
    printedDate: !row.opened && row.source === "package" ? row.useBy : undefined,
    estimatedDate: !row.opened && row.source === "estimated" ? row.useBy : undefined,
  };
}

export function commitCapture(rows: CaptureRow[]) {
  if (blocksLeft(rows) > 0) return null;
  const added = rows.filter((row) => row.group === "new").map(toFridgeItem);
  const removeIds = rows.filter((row) => row.group === "missing" && row.decision === "used" && row.inventoryId).map((row) => row.inventoryId as string);
  const kept = rows
    .filter((row) => row.group === "kept" && row.dirty && row.inventoryId)
    .map((row) => ({ id: row.inventoryId as string, patch: keptPatch(row) }));
  return { added, removeIds, kept, toast: captureToast(added.length, removeIds.length) };
}

export function openingSheet(mode: CaptureMode, rows: CaptureRow[]): CaptureSheet | null {
  if (mode === "edit-item") return { kind: "edit", id: rows.find((row) => row.group === "new")?.id };
  if (mode === "check-item") return { kind: "check", id: rows.find((row) => row.group === "check")?.id };
  if (mode === "add-missed") return { kind: "add" };
  return null;
}
