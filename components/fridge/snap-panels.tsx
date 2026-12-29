"use client";

import { useEffect, useState } from "react";
import { categoryUseBy, formatDay } from "../../lib/fridge/logic";
import { CloseIcon } from "../../lib/icons";
import type { CaptureRow } from "../../lib/fridge/capture";
import { Button } from "../ui/button";
import { DatePicker } from "../ui/date-picker";
import { IconButton } from "../ui/icon-button";
import { QuantityInput } from "../ui/quantity-input";
import { Select } from "../ui/select";
import { Switch } from "../ui/switch";
import { TextField } from "../ui/text-field";

export function SnapEditPanel({ row, onClose, onSave, onRemove }: { row: CaptureRow; onClose: () => void; onSave: (next: CaptureRow) => void; onRemove: () => void }) {
  const [draft, setDraft] = useState(row);
  useEffect(() => {
    const panel = document.querySelector<HTMLElement>(".snap-panel");
    const field = panel?.querySelector<HTMLElement>("input, button");
    field?.focus();
    return () => document.getElementById(`capture-${row.id}`)?.focus();
  }, [row.id]);

  function toggleOpened() {
    setDraft((current) => {
      const opened = !current.opened;
      return { ...current, opened, source: opened ? "estimated" : current.source, useBy: categoryUseBy(current.category, opened) };
    });
  }

  return (
    <aside className="side-panel snap-panel" aria-label="Edit item">
      <header style={head}>
        <h2 style={title}>Edit item</h2>
        <IconButton variant="Ghost" size="SM" aria-label="Close" icon={<CloseIcon />} onClick={onClose} />
      </header>
      <div style={body}>
        <TextField label="Name" value={draft.name} state="Filled" showHelper={false} onChange={(name) => setDraft((current) => ({ ...current, name }))} />
        <Select label="Category" value={draft.category} showHelper={false} state="Selected" />
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)" }}>
          <span style={{ fontSize: "var(--font-size-body-sm)", fontWeight: "var(--font-weight-semibold)", color: "var(--color-text-secondary)" }}>Quantity</span>
          <QuantityInput value={draft.quantity} />
        </div>
        <Switch label="Opened" selection={draft.opened ? "On" : "Off"} showDescription={false} onChange={toggleOpened} />
        <DatePicker label="Use by" value={formatDay(draft.useBy)} showHelper={false} state="Selected" />
        <Button variant="Link" size="MD" label="Not mine, remove" onClick={onRemove} />
        <Button variant="Primary" size="MD" label="Save" onClick={() => onSave({ ...draft, dirty: true })} />
      </div>
    </aside>
  );
}

export function SnapAddPanel({ onClose, onAdd }: { onClose: () => void; onAdd: (row: CaptureRow) => void }) {
  const [name, setName] = useState("Cucumber");
  useEffect(() => {
    document.querySelector<HTMLElement>(".snap-panel input")?.focus();
    return () => document.getElementById("snap-add")?.focus();
  }, []);
  return (
    <aside className="side-panel snap-panel" aria-label="Add something we missed">
      <header style={head}>
        <h2 style={title}>Add something we missed</h2>
        <IconButton variant="Ghost" size="SM" aria-label="Close" icon={<CloseIcon />} onClick={onClose} />
      </header>
      <div style={body}>
        <TextField label="Name" value={name} state="Filled" showHelper={false} onChange={setName} />
        <Select label="Category" value="Produce" showHelper={false} state="Selected" />
        <DatePicker label="Use by" value="" showHelper={false} />
        <Button
          variant="Primary"
          size="MD"
          label="Add"
          onClick={() =>
            onAdd({
              id: `cap-extra-${Date.now()}`,
              group: "new",
              name: name || "Cucumber",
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
    </aside>
  );
}

const head = { display: "flex", alignItems: "center", justifyContent: "space-between", gap: "var(--space-inline-md)", padding: "var(--space-inset-lg)" } as const;
const title = { margin: 0, fontSize: "var(--font-size-heading-sm)", fontWeight: "var(--font-weight-semibold)" } as const;
const body = { display: "flex", flexDirection: "column", gap: "var(--space-stack-md)", padding: "0 var(--space-inset-lg) var(--space-inset-lg)", overflow: "auto" } as const;