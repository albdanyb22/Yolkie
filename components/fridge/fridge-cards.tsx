"use client";

import type { ReactNode } from "react";
import { formatDay, freshness, freshnessLabel, expiryOf, type FridgeItem } from "../../lib/fridge/logic";
import { Badge, type BadgeTone } from "../ui/badge";
import { Media } from "../ui/media";

/** Desktop card for a fridge item. Same structure as the Nearby food card: photo, name, meta, status, then actions. */
export function FridgeCard({ item, onOpen, status = true, tag, actions }: { item: FridgeItem; onOpen: (id: string) => void; status?: boolean; tag?: ReactNode; actions?: ReactNode }) {
  const label = freshnessLabel(freshness(item));
  return (
    <article
      style={{
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        borderRadius: "var(--radius-card)",
        background: "var(--color-background-surface)",
        border: "var(--border-hairline) solid var(--color-border-subtle)",
      }}
    >
      <button
        type="button"
        onClick={() => onOpen(item.id)}
        aria-label={label ? `${item.name}, ${label}` : item.name}
        style={{ display: "block", width: "100%", padding: 0, border: "none", background: "transparent", textAlign: "left", color: "inherit", font: "inherit", cursor: "pointer" }}
      >
        <span style={{ position: "relative", display: "block", width: "100%", height: "var(--size-media-h)" }}>
          <span style={{ position: "absolute", inset: 0, ["--size-media-w" as string]: "100%", ["--size-media-h" as string]: "100%" }}>
            <Media alt="" src={item.hero ?? item.image} radius="0" />
          </span>
        </span>
        <span style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)", padding: "var(--space-inset-md)" }}>
          <span style={{ fontSize: "var(--font-size-body-base)", fontWeight: "var(--font-weight-semibold)", color: "var(--color-text-primary)" }}>{item.name}</span>
          <span style={{ fontSize: "var(--font-size-body-xs)", color: "var(--color-text-secondary)" }}>
            {item.category} · {item.opened ? "Opened" : "Sealed"} · Use by {formatDay(expiryOf(item))}
          </span>
          {status && (label || tag) ? (
            <span style={{ display: "flex", alignItems: "center", gap: "var(--space-inline-sm)" }}>
              {label ? <Badge tone={freshnessTone(label)} emphasis="Subtle" label={label} /> : null}
              {tag}
            </span>
          ) : null}
        </span>
      </button>
      {actions ? <div style={{ display: "flex", gap: "var(--space-inline-sm)", padding: "0 var(--space-inset-md) var(--space-inset-md)", marginTop: "auto" }}>{actions}</div> : null}
    </article>
  );
}

export function freshnessTone(label: string): BadgeTone {
  if (label === "Use today") return "Warning";
  if (label === "Use soon") return "Info";
  return "Neutral";
}
