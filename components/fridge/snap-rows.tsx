"use client";

import { useState, type CSSProperties } from "react";
import { ChevronIcon } from "../../lib/icons";
import { blocksLeft, confirmCheck, dateLine, type CaptureRow } from "../../lib/fridge/capture";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Chip } from "../ui/chip";
import { Photo } from "./bits";

export function ReviewList({
  rows,
  activeId,
  onActive,
  onEdit,
  onDecide,
  onResolve,
  onRemove,
  onAdd,
}: {
  rows: CaptureRow[];
  activeId?: string;
  onActive: (id: string) => void;
  onEdit: (id: string) => void;
  onDecide: (id: string, decision: "used" | "still") => void;
  onResolve: (next: CaptureRow) => void;
  onRemove: (id: string) => void;
  onAdd: () => void;
}) {
  const found = rows.filter((row) => row.group !== "missing").length;
  const checks = rows.filter((row) => row.group === "check");
  const missing = rows.filter((row) => row.group === "missing");
  const fresh = rows.filter((row) => row.group === "new");
  const kept = rows.filter((row) => row.group === "kept");
  return (
    <div className="snap-results">
      <h2 style={{ margin: 0, fontSize: "var(--font-size-heading-sm)", fontWeight: "var(--font-weight-semibold)" }}>{`We found ${found} items`}</h2>
      {checks.length > 0 ? (
        <section style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)" }}>
          <h3 style={groupTitle}>{`Check these (${checks.length})`}<span style={groupNote}>Pick the right option</span></h3>
          {checks.map((row) => <CheckRow key={row.id} row={row} active={activeId === row.id} onResolve={onResolve} onRemove={() => onRemove(row.id)} />)}
        </section>
      ) : null}
      {missing.length > 0 ? (
        <section style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)" }}>
          <h3 style={groupTitle}>{`Not seen this time (${missing.length})`}<span style={groupNote}>Was it used?</span></h3>
          {missing.map((row) => <MissingRow key={row.id} row={row} onDecide={onDecide} />)}
        </section>
      ) : null}
      {fresh.length > 0 ? (
        <section style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)" }}>
          <h3 style={groupTitle}>{`New (${fresh.length})`}<span style={groupNote}>Added with today&apos;s date</span></h3>
          {fresh.map((row) => <NamedRow key={row.id} row={row} active={activeId === row.id} detail={dateLine(row)} onOpen={() => { onActive(row.id); onEdit(row.id); }} />)}
        </section>
      ) : null}
      {kept.length > 0 ? <KeptGroup rows={kept} activeId={activeId} onOpen={(id) => { onActive(id); onEdit(id); }} /> : null}
      <Button id="snap-add" variant="Link" size="MD" label="Add something we missed" onClick={onAdd} />
    </div>
  );
}

export function reviewBlocks(rows: CaptureRow[]) {
  return blocksLeft(rows);
}

function CheckRow({ row, active, onResolve, onRemove }: { row: CaptureRow; active: boolean; onResolve: (next: CaptureRow) => void; onRemove: () => void }) {
  return (
    <div id={`capture-${row.id}`} style={card(active)}>
      <span style={{ display: "flex", alignItems: "center", gap: "var(--space-inline-sm)" }}>
        {row.marker ? <Badge tone="Neutral" emphasis="Subtle" label={String(row.marker)} /> : null}
        <span>
          <span style={nameStyle}>{row.question}</span>
          <span style={metaStyle}>We weren&apos;t sure. Choose one.</span>
        </span>
      </span>
      <div role="radiogroup" aria-label={row.question} style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-inline-sm)" }}>
        {(row.options ?? []).map((option) => (
          <Chip key={option} role="radio" label={option} selected="False" aria-checked={false} onClick={() => onResolve(confirmCheck(row, option))} />
        ))}
      </div>
      <Button variant="Link" size="SM" label="Not food, remove" onClick={onRemove} />
    </div>
  );
}

function MissingRow({ row, onDecide }: { row: CaptureRow; onDecide: (id: string, decision: "used" | "still") => void }) {
  return (
    <div id={`capture-${row.id}`} style={{ ...card(false), flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
      <span style={{ display: "flex", alignItems: "center", gap: "var(--space-inline-sm)" }}>
        <Photo alt="" src={row.image} size="row" />
        <span>
          <span style={nameStyle}>{row.name}</span>
          <span style={metaStyle}>Not in this photo</span>
        </span>
      </span>
      <span style={{ display: "flex", gap: "var(--space-inline-sm)" }}>
        <Button variant="Secondary" size="SM" label="Used it" aria-pressed={row.decision === "used"} onClick={() => onDecide(row.id, "used")} />
        <Button variant="Secondary" size="SM" label="Still there" aria-pressed={row.decision === "still"} onClick={() => onDecide(row.id, "still")} />
      </span>
    </div>
  );
}

function NamedRow({ row, active, detail, onOpen }: { row: CaptureRow; active: boolean; detail: string; onOpen: () => void }) {
  const spoken = row.marker ? `Item ${row.marker}, ${row.name}, ${detail}` : `${row.name}, ${detail}`;
  return (
    <button id={`capture-${row.id}`} type="button" aria-label={spoken} onClick={onOpen} style={{ ...card(active), flexDirection: "row", alignItems: "center", width: "100%", cursor: "pointer", color: "inherit", font: "inherit", textAlign: "left" }}>
      {row.marker ? <Badge tone="Neutral" emphasis="Subtle" label={String(row.marker)} /> : null}
      <span style={{ flex: 1 }}>
        <span style={nameStyle}>{row.name}</span>
        <span style={metaStyle}>{detail}</span>
      </span>
      <span aria-hidden="true" style={{ display: "inline-flex", transform: "rotate(-90deg)" }}><ChevronIcon /></span>
    </button>
  );
}

function KeptGroup({ rows, activeId, onOpen }: { rows: CaptureRow[]; activeId?: string; onOpen: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const lead = rows.slice(0, 3).map((row) => shortName(row.name));
  const rest = rows.length - lead.length;
  const summary = rest > 0 ? `${lead.join(", ")} and ${rest} more` : lead.join(", ");
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)" }}>
      <h3 style={groupTitle}>{`Already in your fridge (${rows.length})`}</h3>
      <button type="button" aria-expanded={open} onClick={() => setOpen((value) => !value)} style={{ ...card(false), flexDirection: "row", alignItems: "center", width: "100%", cursor: "pointer", color: "inherit", font: "inherit", textAlign: "left" }}>
        <span style={{ flex: 1, ...nameStyle }}>{summary}</span>
        <span aria-hidden="true" style={{ display: "inline-flex", transform: "rotate(-90deg)" }}><ChevronIcon /></span>
      </button>
      {open ? rows.map((row) => <NamedRow key={row.id} row={row} active={activeId === row.id} detail="Added Sat 3 Oct" onOpen={() => onOpen(row.id)} />) : null}
    </section>
  );
}

function shortName(name: string) {
  return name.replace(/\s+(×|\d).*$/, "");
}

function card(active: boolean): CSSProperties {
  return {
    display: "flex",
    flexDirection: "column",
    gap: "var(--space-stack-sm)",
    padding: "var(--space-inset-sm)",
    borderRadius: "var(--radius-card)",
    border: `${active ? "var(--border-emphasis)" : "var(--border-hairline)"} solid ${active ? "var(--color-border-brand)" : "var(--color-border-subtle)"}`,
    background: "var(--color-background-surface)",
  };
}

const groupTitle = { display: "flex", alignItems: "baseline", gap: "var(--space-inline-sm)", margin: 0, fontSize: "var(--font-size-body-sm)", fontWeight: "var(--font-weight-semibold)" } as const;
const groupNote = { color: "var(--color-text-secondary)", fontWeight: "var(--font-weight-regular)" } as const;
const nameStyle = { display: "block", fontSize: "var(--font-size-body-sm)", fontWeight: "var(--font-weight-semibold)" } as const;
const metaStyle = { display: "block", color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-xs)" } as const;
