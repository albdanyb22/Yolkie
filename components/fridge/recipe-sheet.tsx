"use client";

import type { IngredientRow } from "../../lib/fridge/recipes";
import { BottomSheet } from "../ui/bottom-sheet";
import { Button } from "../ui/button";
import { Checkbox } from "../ui/checkbox";
import { SheetOverlay } from "./sheet-overlay";

export function MadeItSheet({
  rows,
  checked,
  onToggle,
  onClose,
  onUpdate,
}: {
  rows: IngredientRow[];
  checked: string[];
  onToggle: (id: string) => void;
  onClose: () => void;
  onUpdate: () => void;
}) {
  return (
    <SheetOverlay onClose={onClose}>
      {(close) => (
        <BottomSheet
          title="Nice! Did you use these?"
          onClose={close}
          footer={
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)", padding: "var(--space-inset-md)" }}>
              <Button variant="Primary" size="LG" label="Update my fridge" style={{ width: "100%" }} onClick={onUpdate} />
              <Button variant="Secondary" size="LG" label="Not now" style={{ width: "100%" }} onClick={close} />
            </div>
          }
        >
          {rows.map((row) => (
            <Checkbox
              key={row.itemId}
              selection={row.itemId && checked.includes(row.itemId) ? "Checked" : "Unchecked"}
              label={row.name}
              description={row.amount}
              showDescription
              onClick={() => row.itemId && onToggle(row.itemId)}
            />
          ))}
        </BottomSheet>
      )}
    </SheetOverlay>
  );
}
