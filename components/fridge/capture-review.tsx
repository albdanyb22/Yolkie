"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { Banner } from "../ui/banner";
import { Button } from "../ui/button";
import { Dialog } from "../ui/dialog";
import { IconButton } from "../ui/icon-button";
import { ListItem } from "../ui/list-item";
import { CloseIcon } from "../../lib/icons";
import { blocksLeft, dateLine, type CaptureRow } from "../../lib/fridge/capture";
import { Photo } from "./bits";
import { CaptureFrame } from "./capture-frame";

export function CaptureReview({
  rows,
  photo = "/fridge/snap.jpg",
  hiddenShelves,
  activeId,
  askDiscard,
  onActive,
  onClose,
  onDiscard,
  onKeep,
  onEdit,
  onCheck,
  onDecide,
  onAdd,
  onAnotherPhoto,
  onCommit,
}: {
  rows: CaptureRow[];
  photo?: string;
  hiddenShelves?: boolean;
  activeId?: string;
  askDiscard: boolean;
  onActive: (id: string) => void;
  onClose: () => void;
  onDiscard: () => void;
  onKeep: () => void;
  onEdit: (id: string) => void;
  onCheck: (id: string) => void;
  onDecide: (id: string, decision: "used" | "still") => void;
  onAdd: () => void;
  onAnotherPhoto: () => void;
  onCommit: () => void;
}) {
  const found = rows.filter((row) => row.marker).length;
  const checks = rows.filter((row) => row.group === "check");
  const missing = rows.filter((row) => row.group === "missing");
  const fresh = rows.filter((row) => row.group === "new");
  const kept = rows.filter((row) => row.group === "kept");
  const left = blocksLeft(rows);
  const collapse = rows.length > 20;

  return (
    <div style={{ minHeight: "100dvh", display: "flex", flexDirection: "column", background: "var(--color-background-canvas)", fontFamily: "var(--font-jakarta), sans-serif", color: "var(--color-text-primary)" }}>
      <header style={{ display: "flex", alignItems: "center", gap: "var(--space-inline-md)", padding: "var(--space-inset-md)" }}>
        <IconButton variant="Ghost" size="MD" aria-label="Close" icon={<CloseIcon />} onClick={onClose} />
        <h1 style={{ margin: 0, fontSize: "var(--font-size-heading-sm)", fontWeight: "var(--font-weight-semibold)" }}>Review</h1>
      </header>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "var(--space-stack-md)", padding: "0 var(--space-inset-md) var(--space-inset-lg)" }}>
        <CaptureFrame
          rows={rows}
          src={photo}
          boxes={found}
          activeId={activeId}
          onMarker={(id) => {
            onActive(id);
            document.getElementById(`capture-${id}`)?.scrollIntoView({ block: "center" });
          }}
        />
        {hiddenShelves ? <Banner tone="Warning" message="Some shelves look hidden." actionLabel="Add another photo" showClose={false} onAction={onAnotherPhoto} /> : null}
        <h2 style={{ margin: 0, fontSize: "var(--font-size-heading-sm)", fontWeight: "var(--font-weight-semibold)" }}>{`We found ${found} items`}</h2>
        {checks.length > 0 ? <ReviewGroup title={`Check these (${checks.length})`}>{checks.map((row) => <CheckRow key={row.id} row={row} active={activeId === row.id} onOpen={() => { onActive(row.id); onCheck(row.id); }} />)}</ReviewGroup> : null}
        {missing.length > 0 ? <ReviewGroup title={`Not seen this time (${missing.length})`} startCollapsed={collapse}>{missing.map((row) => <MissingRow key={row.id} row={row} onDecide={onDecide} />)}</ReviewGroup> : null}
        {fresh.length > 0 ? <ReviewGroup title={`New (${fresh.length})`} startCollapsed={collapse}>{fresh.map((row) => <NamedRow key={row.id} row={row} active={activeId === row.id} onOpen={() => { onActive(row.id); onEdit(row.id); }} />)}</ReviewGroup> : null}
        {kept.length > 0 ? <ReviewGroup title={`Already in your fridge (${kept.length})`} startCollapsed>{kept.map((row) => <NamedRow key={row.id} row={row} active={activeId === row.id} kept onOpen={() => { onActive(row.id); onEdit(row.id); }} />)}</ReviewGroup> : null}
        <Button variant="Link" size="LG" label="Add something we missed" onClick={onAdd} />
        <p style={{ margin: 0, color: "var(--color-text-tertiary)", fontSize: "var(--font-size-body-xs)" }}>We delete the photo after reading it.</p>
      </div>
      <div style={{ position: "sticky", bottom: 0, display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)", padding: "var(--space-inset-md)", background: "var(--color-background-canvas)" }}>
        {left > 0 ? <p style={{ margin: 0, color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-xs)" }}>{`Check ${left} ${left === 1 ? "item" : "items"} to continue`}</p> : null}
        <Button variant="Primary" size="LG" label="Looks right" style={{ width: "100%" }} disabled={left > 0} onClick={onCommit} />
      </div>
      {askDiscard ? (
        <div style={{ position: "fixed", inset: 0, zIndex: 5, display: "grid", placeItems: "center", padding: "var(--space-inset-lg)", background: "color-mix(in srgb, var(--color-background-inverse) calc(var(--opacity-scrim) * 100%), transparent)" }}>
          <Dialog size="SM" title="Discard this photo?" body="Nothing will be added to your fridge." confirmLabel="Discard" cancelLabel="Keep editing" onConfirm={onDiscard} onCancel={onKeep} />
        </div>
      ) : null}
    </div>
  );
}

function ReviewGroup({ title, startCollapsed = false, children }: { title: string; startCollapsed?: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(!startCollapsed);
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)" }}>
      {startCollapsed ? (
        <button type="button" onClick={() => setOpen((value) => !value)} style={{ display: "block", width: "100%", padding: 0, border: "none", background: "transparent", textAlign: "left", cursor: "pointer" }}>
          <ListItem lines="One" title={title} showAvatar={false} showMeta={false} showChevron />
        </button>
      ) : (
        <h2 style={{ margin: 0, fontSize: "var(--font-size-heading-sm)", fontWeight: "var(--font-weight-semibold)" }}>{title}</h2>
      )}
      {open ? children : null}
    </section>
  );
}

function CheckRow({ row, active, onOpen }: { row: CaptureRow; active: boolean; onOpen: () => void }) {
  return (
    <button id={`capture-${row.id}`} type="button" onClick={onOpen} aria-label={row.question} style={rowButton(active)}>
      <Photo alt="" src={row.image} size="row" />
      <span style={{ fontSize: "var(--font-size-body-sm)", fontWeight: "var(--font-weight-semibold)" }}>{row.question}</span>
    </button>
  );
}

function MissingRow({ row, onDecide }: { row: CaptureRow; onDecide: (id: string, decision: "used" | "still") => void }) {
  return (
    <div id={`capture-${row.id}`} style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)", padding: "var(--space-inset-sm)", borderRadius: "var(--radius-card)", border: "var(--border-hairline) solid var(--color-border-subtle)", background: "var(--color-background-surface)" }}>
      <span style={{ display: "flex", alignItems: "center", gap: "var(--space-inline-md)" }}>
        <Photo alt="" src={row.image} size="row" />
        <span>
          <span style={{ display: "block", fontSize: "var(--font-size-body-sm)", fontWeight: "var(--font-weight-semibold)" }}>{row.name}</span>
          <span style={{ color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-xs)" }}>Not in this photo</span>
        </span>
      </span>
      <span style={{ display: "flex", gap: "var(--space-inline-sm)" }}>
        <Button variant="Secondary" size="SM" label="Used it" aria-pressed={row.decision === "used"} onClick={() => onDecide(row.id, "used")} />
        <Button variant="Secondary" size="SM" label="Still there" aria-pressed={row.decision === "still"} onClick={() => onDecide(row.id, "still")} />
      </span>
    </div>
  );
}

function NamedRow({ row, active, kept = false, onOpen }: { row: CaptureRow; active: boolean; kept?: boolean; onOpen: () => void }) {
  const detail = kept ? `Added Sat 3 Oct` : `${row.quantity} · ${dateLine(row)}`;
  const spoken = row.marker ? `Item ${row.marker}, ${row.name}, ${detail}` : row.name;
  return (
    <button id={`capture-${row.id}`} type="button" aria-label={spoken} onClick={onOpen} style={rowButton(active)}>
      <span style={{ width: "var(--spacing-24)", color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-sm)" }}>{row.marker}</span>
      <span>
        <span style={{ display: "block", fontSize: "var(--font-size-body-sm)", fontWeight: "var(--font-weight-semibold)" }}>{row.name}</span>
        <span style={{ color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-xs)" }}>{detail}</span>
      </span>
    </button>
  );
}

function rowButton(active: boolean): CSSProperties {
  return {
    display: "flex",
    alignItems: "center",
    gap: "var(--space-inline-md)",
    width: "100%",
    padding: "var(--space-inset-sm)",
    borderRadius: "var(--radius-card)",
    border: `${active ? "var(--border-emphasis)" : "var(--border-hairline)"} solid ${active ? "var(--color-border-brand)" : "var(--color-border-subtle)"}`,
    background: "var(--color-background-surface)",
    textAlign: "left",
    cursor: "pointer",
    color: "inherit",
  };
}
