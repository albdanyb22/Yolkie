"use client";

import { go } from "../../lib/fridge/navigate";
import { Button } from "../ui/button";

export function StubPage({ title, body }: { title: string; body: string }) {
  return (
    <main
      style={{
        height: "var(--vv-height, 100dvh)",
        overflow: "auto",
        display: "flex",
        flexDirection: "column",
        gap: "var(--space-stack-md)",
        padding: "var(--space-inset-lg)",
        background: "var(--color-background-canvas)",
        fontFamily: "var(--font-jakarta), sans-serif",
      }}
    >
      <Button variant="Link" size="MD" label="Back to My Fridge" onClick={() => go("/fridge")} />
      <h1 style={{ margin: 0, fontSize: "var(--font-size-heading-lg)", fontWeight: "var(--font-weight-semibold)", color: "var(--color-text-primary)" }}>{title}</h1>
      <p style={{ margin: 0, color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-sm)" }}>{body}</p>
    </main>
  );
}
