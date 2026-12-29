"use client";

import { useState } from "react";
import { BottomSheet } from "../ui/bottom-sheet";
import { Button } from "../ui/button";
import { DatePicker } from "../ui/date-picker";
import { QuantityInput } from "../ui/quantity-input";
import { Select } from "../ui/select";
import { Switch } from "../ui/switch";
import { TextField } from "../ui/text-field";
import { formatDay, openItem, expiryOf, type FridgeItem } from "../../lib/fridge/logic";
import { SheetOverlay } from "./sheet-overlay";

export function EditSheet({
  item,
  onClose,
  onSave,
  onRemove,
}: {
  item: FridgeItem;
  onClose: () => void;
  onSave: (next: FridgeItem) => void;
  onRemove: () => void;
}) {
  const [draft, setDraft] = useState(item);

  function toggleOpened() {
    setDraft((current) => (current.opened ? { ...current, opened: false, openedAt: undefined, editedDate: undefined } : openItem(current)));
  }

  return (
    <SheetOverlay onClose={onClose}>
      {(close) => <BottomSheet
        title="Edit item"
        onClose={close}
        footer={
          <div style={{ padding: "var(--space-inset-md)" }}>
            <Button variant="Primary" size="LG" label="Save" style={{ width: "100%" }} onClick={() => onSave(draft)} />
          </div>
        }
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-md)" }}>
          <TextField label="Name" value={draft.name} state="Filled" showHelper={false} />
          <Select label="Category" value={draft.category} showHelper={false} state="Selected" />
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)" }}>
            <span style={{ fontSize: "var(--font-size-body-sm)", fontWeight: "var(--font-weight-semibold)", color: "var(--color-text-secondary)" }}>Quantity</span>
            <QuantityInput value={draft.quantity} />
          </div>
          <button
            type="button"
            onClick={toggleOpened}
            style={{ display: "block", width: "100%", padding: 0, border: "none", background: "transparent", textAlign: "left", cursor: "pointer" }}
          >
            <Switch label="Opened" selection={draft.opened ? "On" : "Off"} showDescription={false} />
          </button>
          <DatePicker label="Date" value={formatDay(expiryOf(draft))} showHelper={false} state="Selected" />
          <Button variant="Error" size="LG" label="Not mine, remove" style={{ width: "100%" }} onClick={onRemove} />
        </div>
      </BottomSheet>}
    </SheetOverlay>
  );
}
