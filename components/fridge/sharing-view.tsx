"use client";

import { go } from "../../lib/fridge/navigate";
import { useState } from "react";
import { TrashIcon } from "../../lib/icons";
import { applyChatSharing } from "../../lib/fridge/chat";
import { useLayoutMode } from "../../lib/fridge/layout";
import { postedGiving, requestRow, sharingAsFridgeItem, visibleSharing, type SharingRow } from "../../lib/fridge/sharing";
import { useFridge } from "../../lib/fridge/store";
import { Badge, type BadgeTone } from "../ui/badge";
import { BottomSheet } from "../ui/bottom-sheet";
import { Button } from "../ui/button";
import { IconButton } from "../ui/icon-button";
import { Media } from "../ui/media";
import { Heading, Photo } from "./bits";
import { SheetOverlay } from "./sheet-overlay";

export function SharingView({ removed, onRemove }: { removed: string[]; onRemove: (id: string) => void }) {
  const { items, requests, cancelled, threads } = useFridge();
  const desk = useLayoutMode() !== "mobile";
  const { giving, getting } = applyChatSharing(visibleSharing(removed, requests.map(requestRow), cancelled, postedGiving(items)), threads);
  const [pending, setPending] = useState<SharingRow | null>(null);
  const [leaving, setLeaving] = useState<string | null>(null);
  function beginRemove(id: string) {
    setPending(null);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onRemove(id);
      return;
    }
    setLeaving(id);
  }
  if (giving.length + getting.length === 0) return <SharingEmpty />;
  return (
    <main style={{ flex: 1, display: "flex", flexDirection: "column", gap: "var(--space-stack-md)", padding: "var(--space-stack-sm) var(--space-inset-md) var(--space-inset-lg)" }}>
      <SharingSection title="You’re giving" rows={giving} desk={desk} leaving={leaving} onCollapsed={onRemove} onRemove={setPending} />
      <SharingSection title="You’re getting" rows={getting} desk={desk} leaving={leaving} onCollapsed={onRemove} onRemove={setPending} />
      {pending ? <RemoveSharingSheet row={pending} onClose={() => setPending(null)} onRemove={beginRemove} /> : null}
    </main>
  );
}

function SharingSection({ title, rows, desk, leaving, onCollapsed, onRemove }: { title: string; rows: SharingRow[]; desk: boolean; leaving: string | null; onCollapsed: (id: string) => void; onRemove: (row: SharingRow) => void }) {
  if (rows.length === 0) return null;
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "var(--space-inline-sm)" }}>
        <Heading>{title}</Heading>
        <Badge tone="Neutral" emphasis="Subtle" label={String(rows.length)} />
      </div>
      <div className={desk ? "fridge-card-grid sharing-grid" : undefined} style={desk ? undefined : { display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)" }}>
        {rows.map((row) => (
          <div
            key={row.id}
            className={leaving === row.id ? "ds-collapse" : undefined}
            onAnimationEnd={() => {
              if (leaving === row.id) onCollapsed(row.id);
            }}
          >
            <div style={desk ? { height: "100%", display: "flex", flexDirection: "column" } : undefined}>
              {desk ? <SharingCard row={row} onRemove={() => onRemove(row)} /> : <SharingItem row={row} onRemove={() => onRemove(row)} />}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function SharingCard({ row, onRemove }: { row: SharingRow; onRemove: () => void }) {
  const status = statusParts(row.status);
  return (
    <article
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        overflow: "hidden",
        borderRadius: "var(--radius-card)",
        background: "var(--color-background-surface)",
        border: "var(--border-hairline) solid var(--color-border-subtle)",
      }}
    >
      <button
        type="button"
        onClick={() => go(row.href)}
        aria-label={`${row.name}, ${row.status}`}
        style={{ display: "block", width: "100%", padding: 0, border: "none", background: "transparent", textAlign: "left", color: "inherit", font: "inherit", cursor: "pointer" }}
      >
        <span style={{ position: "relative", display: "block", width: "100%", height: "var(--size-media-h)" }}>
          <span style={{ position: "absolute", inset: 0, ["--size-media-w" as string]: "100%", ["--size-media-h" as string]: "100%" }}>
            <Media alt="" src={row.image} radius="0" />
          </span>
        </span>
        <span style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)", padding: "var(--space-inset-md)" }}>
          <span style={{ fontSize: "var(--font-size-body-base)", fontWeight: "var(--font-weight-semibold)", color: "var(--color-text-primary)" }}>{row.name}</span>
          <span style={{ fontSize: "var(--font-size-body-xs)", color: "var(--color-text-secondary)" }}>{row.detail}</span>
          <span style={{ display: "flex", alignItems: "center", gap: "var(--space-inline-sm)" }}>
            <Badge tone={status.tone} emphasis="Subtle" label={status.lead} />
            {status.rest ? <span style={{ fontSize: "var(--font-size-body-xs)", color: "var(--color-text-secondary)" }}>{status.rest}</span> : null}
          </span>
        </span>
      </button>
      <div style={{ display: "flex", gap: "var(--space-inline-sm)", padding: "0 var(--space-inset-md) var(--space-inset-md)", marginTop: "auto" }}>
        <Button variant="Secondary" size="SM" label="Remove" aria-label={`Remove ${row.name}`} onClick={onRemove} style={{ flex: "1 1 0" }} />
      </div>
    </article>
  );
}

function SharingItem({ row, onRemove }: { row: SharingRow; onRemove: () => void }) {
  const status = statusParts(row.status);
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "var(--space-inline-md)",
        padding: "var(--space-inset-sm)",
        border: "var(--border-hairline) solid var(--color-border-subtle)",
        borderRadius: "var(--radius-card)",
        background: "var(--color-background-surface)",
      }}
    >
      <button
        type="button"
        onClick={() => go(row.href)}
        style={{ flex: 1, display: "flex", alignItems: "center", gap: "var(--space-inline-md)", minWidth: 0, padding: 0, border: "none", background: "transparent", textAlign: "left", cursor: "pointer", color: "inherit" }}
      >
        <Photo alt="" src={row.image} size="row" />
        <span style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-xs)" }}>
          <span style={{ fontSize: "var(--font-size-body-sm)", fontWeight: "var(--font-weight-semibold)", color: "var(--color-text-primary)" }}>{row.name}</span>
          <span style={{ display: "flex", alignItems: "center", gap: "var(--space-inline-sm)" }}>
            <Badge tone={status.tone} emphasis="Subtle" label={status.lead} />
            <span style={{ color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-xs)" }}>{status.rest || row.detail}</span>
          </span>
        </span>
      </button>
      <IconButton variant="Link" size="SM" aria-label={`Remove ${row.name}`} icon={<TrashIcon />} onClick={onRemove} style={{ color: "var(--color-icon-error)" }} />
    </div>
  );
}

function statusParts(status: string): { lead: string; rest: string; tone: BadgeTone } {
  const [lead, ...rest] = status.split(" · ");
  const tone: BadgeTone = lead.startsWith("Accepted") ? "Success" : lead.startsWith("Sent") ? "Info" : /^\d/.test(lead) ? "Warning" : "Neutral";
  return { lead, rest: rest.join(" · "), tone };
}

function RemoveSharingSheet({ row, onClose, onRemove }: { row: SharingRow; onClose: () => void; onRemove: (id: string) => void }) {
  const { items, add, remove, setNotice } = useFridge();
  const inFridge = items.some((item) => item.id === row.id);

  function finish(action: "fridge" | "used") {
    if (action === "fridge") {
      if (!inFridge) add([sharingAsFridgeItem(row)]);
      setNotice(inFridge ? "Moved to your fridge." : "Added to your fridge.");
    } else {
      if (inFridge) remove(row.id);
      setNotice(inFridge ? "Done. We took it out of your fridge." : "Marked as used.", "Info");
    }
    onRemove(row.id);
    onClose();
  }

  return (
    <SheetOverlay onClose={onClose}>
      {(close) => (
        <BottomSheet
          title="Remove from sharing?"
          onClose={close}
          footer={
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)", padding: "var(--space-inset-md)" }}>
              <Button variant="Primary" size="LG" label="Move to my fridge" style={{ width: "100%" }} onClick={() => finish("fridge")} />
              <Button variant="Secondary" size="LG" label="I used it" style={{ width: "100%" }} onClick={() => finish("used")} />
            </div>
          }
        >
          <p style={{ margin: 0, color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-sm)" }}>{row.name}</p>
        </BottomSheet>
      )}
    </SheetOverlay>
  );
}

function SharingEmpty() {
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "var(--space-stack-md)", padding: "var(--spacing-48) var(--space-inset-lg)", textAlign: "center" }}>
      <div>
        <h2 style={{ margin: 0, fontSize: "var(--font-size-body-sm)", fontWeight: "var(--font-weight-semibold)", color: "var(--color-text-primary)" }}>Nothing shared yet</h2>
        <p style={{ margin: "var(--space-stack-sm) 0 0", color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-xs)" }}>Share food you won’t use in time, or find something on Nearby. Both show up here.</p>
      </div>
      <Button variant="Primary" size="MD" label="Find food nearby" onClick={() => go("/nearby")} />
    </div>
  );
}
