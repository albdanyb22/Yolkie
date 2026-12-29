"use client";

import { useState, type ReactNode } from "react";
import { categoryUseBy, formatDay } from "../../lib/fridge/logic";
import { confirmCheck, type CaptureRow } from "../../lib/fridge/capture";
import { BottomSheet } from "../ui/bottom-sheet";
import { Button } from "../ui/button";
import { DatePicker } from "../ui/date-picker";
import { QuantityInput } from "../ui/quantity-input";
import { RadioButton } from "../ui/radio-button";
import { Select } from "../ui/select";
import { Switch } from "../ui/switch";
import { TextField } from "../ui/text-field";
import { Photo } from "./bits";
import { SheetOverlay } from "./sheet-overlay";

function SheetScrim({ onClose, children }: { onClose: () => void; children: (close: () => void) => ReactNode }) {
  return <SheetOverlay onClose={onClose}>{children}</SheetOverlay>;
}

export function CaptureEditSheet({ row, onClose, onSave, onRemove }: { row: CaptureRow; onClose: () => void; onSave: (next: CaptureRow) => void; onRemove: () => void }) {
  const [draft, setDraft] = useState(row);

  function toggleOpened() {
    setDraft((current) => {
      const opened = !current.opened;
      return { ...current, opened, source: opened ? "estimated" : current.source, useBy: categoryUseBy(current.category, opened) };
    });
  }

  return (
    <SheetScrim onClose={onClose}>
      {(close) => (
        <BottomSheet
          title="Edit item"
          onClose={close}
          footer={
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)", padding: "var(--space-inset-md)" }}>
              <Button variant="Link" size="LG" label="Not mine, remove" onClick={onRemove} />
              <Button variant="Primary" size="LG" label="Save" style={{ width: "100%" }} onClick={() => onSave({ ...draft, dirty: true })} />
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
            <button type="button" onClick={toggleOpened} style={{ display: "block", width: "100%", padding: 0, border: "none", background: "transparent", textAlign: "left", cursor: "pointer" }}>
              <Switch label="Opened" selection={draft.opened ? "On" : "Off"} showDescription={false} />
            </button>
            <DatePicker label="Use by" value={formatDay(draft.useBy)} showHelper={false} state="Selected" />
          </div>
        </BottomSheet>
      )}
    </SheetScrim>
  );
}

export function CaptureCheckSheet({ row, onClose, onConfirm, onRemove }: { row: CaptureRow; onClose: () => void; onConfirm: (next: CaptureRow) => void; onRemove: () => void }) {
  const [choice, setChoice] = useState<string | null>(null);
  const options = row.options ?? [];
  return (
    <SheetScrim onClose={onClose}>
      {(close) => (
        <BottomSheet
          title={row.question}
          onClose={close}
          footer={
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)", padding: "var(--space-inset-md)" }}>
              <Button variant="Link" size="LG" label="Not food, remove" onClick={onRemove} />
              <Button variant="Primary" size="LG" label="Confirm" style={{ width: "100%" }} disabled={!choice} onClick={() => choice && onConfirm(confirmCheck(row, choice))} />
            </div>
          }
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-md)" }}>
            <Photo alt="" src={row.image} size="hero" />
            {options.map((option) => (
              <RadioButton key={option} label={option} showDescription={false} selection={choice === option ? "Selected" : "Unselected"} onSelect={() => setChoice(option)} />
            ))}
            {choice === "Something else" ? <TextField label="Name" value="Something else" state="Filled" showHelper={false} /> : null}
          </div>
        </BottomSheet>
      )}
    </SheetScrim>
  );
}

export function CaptureAddSheet({ onClose, onAdd }: { onClose: () => void; onAdd: (row: CaptureRow) => void }) {
  return (
    <SheetScrim onClose={onClose}>
      {(close) => (
        <BottomSheet
          title="Add something we missed"
          onClose={close}
          footer={
            <div style={{ padding: "var(--space-inset-md)" }}>
              <Button
                variant="Primary"
                size="LG"
                label="Add"
                style={{ width: "100%" }}
                onClick={() =>
                  onAdd({
                    id: `cap-extra-${Date.now()}`,
                    group: "new",
                    name: "Cucumber",
                    quantity: "1",
                    category: "Produce",
                    form: "whole",
                    useBy: categoryUseBy("Produce", false),
                    source: "estimated",
                    opened: false,
                  })
                }
              />
            </div>
          }
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-md)" }}>
            <TextField label="Name" value="Cucumber" state="Filled" showHelper={false} />
            <Select label="Category" value="Produce" showHelper={false} state="Selected" />
            <DatePicker label="Use by" value="" showHelper={false} />
          </div>
        </BottomSheet>
      )}
    </SheetScrim>
  );
}
