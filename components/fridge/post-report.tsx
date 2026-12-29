"use client";

import { useState } from "react";
import { REPORT_REASONS, type NearbyPost } from "../../lib/fridge/nearby";
import { CloseIcon } from "../../lib/icons";
import { Button } from "../ui/button";
import { IconButton } from "../ui/icon-button";
import { Media } from "../ui/media";
import { RadioButton } from "../ui/radio-button";

export function PostReport({ post, onClose, onSent }: { post: NearbyPost; onClose: () => void; onSent: () => void }) {
  const [reason, setReason] = useState<string | null>(null);
  return (
    <div style={{ minHeight: "100dvh", display: "flex", flexDirection: "column", background: "var(--color-background-canvas)", fontFamily: "var(--font-jakarta), sans-serif" }}>
      <header style={{ display: "flex", alignItems: "center", gap: "var(--space-inline-sm)", padding: "var(--space-inset-sm) var(--space-inset-md)" }}>
        <IconButton variant="Ghost" size="MD" aria-label="Close" icon={<CloseIcon />} onClick={onClose} />
        <h1 style={{ margin: 0, fontSize: "var(--font-size-heading-sm)", fontWeight: "var(--font-weight-semibold)", color: "var(--color-text-primary)" }}>Report this post</h1>
      </header>
      <main style={{ flex: 1, display: "flex", flexDirection: "column", gap: "var(--space-stack-md)", padding: "var(--space-inset-md)" }}>
        <div>
          <h2 style={{ margin: 0, fontSize: "var(--font-size-heading-sm)", fontWeight: "var(--font-weight-semibold)", color: "var(--color-text-primary)" }}>What&apos;s the issue?</h2>
          <p style={{ margin: "var(--space-stack-xs) 0 0", color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-sm)" }}>
            Reports are reviewed. The neighbor is not told who reported them.
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-inline-md)", padding: "var(--space-inset-sm)", borderRadius: "var(--radius-card)", border: "var(--border-hairline) solid var(--color-border-subtle)", background: "var(--color-background-surface)" }}>
          <span style={{ width: "var(--spacing-48)", height: "var(--spacing-48)", display: "block", flexShrink: 0, ["--size-media-w" as string]: "var(--spacing-48)", ["--size-media-h" as string]: "var(--spacing-48)" }}>
            <Media alt="" src={post.image} />
          </span>
          <div>
            <p style={{ margin: 0, fontSize: "var(--font-size-body-sm)", fontWeight: "var(--font-weight-semibold)", color: "var(--color-text-primary)" }}>{post.name}</p>
            <p style={{ margin: 0, fontSize: "var(--font-size-body-xs)", color: "var(--color-text-secondary)" }}>Shared by {post.giver}</p>
          </div>
        </div>
        <div role="radiogroup" aria-label="What's the issue?" style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)" }}>
          {REPORT_REASONS.map((item) => (
            <div key={item.id} style={{ borderRadius: "var(--radius-card)", border: "var(--border-hairline) solid var(--color-border-subtle)", background: "var(--color-background-surface)", paddingInline: "var(--space-inset-md)" }}>
              <RadioButton selection={reason === item.id ? "Selected" : "Unselected"} label={item.label} description={item.description} showDescription onSelect={() => setReason(item.id)} />
            </div>
          ))}
        </div>
      </main>
      <footer style={{ padding: "var(--space-inset-md)", borderTop: "var(--border-hairline) solid var(--color-border-subtle)", background: "var(--color-background-surface)" }}>
        <Button variant="Primary" size="LG" label="Send report" disabled={!reason} onClick={onSent} style={{ width: "100%" }} />
      </footer>
    </div>
  );
}
