import type { ReactNode } from "react";
import { CloseIcon } from "../../lib/icons";
import { Button } from "./button";
import { IconButton } from "./icon-button";

export function BottomSheet({
  title = "Share report",
  body = "Send a link or export a PDF. Recipients keep the same filters you have open.",
  confirmLabel = "Share link",
  cancelLabel = "Cancel",
  children,
  footer,
  onClose,
}: {
  title?: string;
  body?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  children?: ReactNode;
  footer?: ReactNode;
  onClose?: () => void;
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ds-sheet-title"
      style={{
        width: "100%",
        maxHeight: "90dvh",
        display: "flex",
        flexDirection: "column",
        background: "var(--color-background-surface)",
        borderRadius: "var(--radius-sheet) var(--radius-sheet) 0 0",
        boxShadow: "var(--elevation-5)",
      }}
    >
      <span
        aria-hidden="true"
        data-sheet-grab=""
        style={{
          alignSelf: "center",
          width: "var(--spacing-48)",
          height: "var(--size-dot-sm)",
          marginTop: "var(--space-stack-sm)",
          borderRadius: "var(--radius-pill)",
          background: "var(--color-border-subtle)",
        }}
      />
      <header data-sheet-grab="" style={{ display: "flex", alignItems: "center", gap: "var(--space-inline-md)", padding: "var(--space-inset-md) var(--space-inset-lg)" }}>
        <h2 id="ds-sheet-title" style={{ margin: 0, flex: 1, fontSize: "var(--font-size-heading-base)", fontWeight: "var(--font-weight-semibold)" }}>
          {title}
        </h2>
        {onClose ? <IconButton variant="Ghost" size="SM" aria-label="Close" icon={<CloseIcon />} onClick={onClose} /> : null}
      </header>
      {children ? (
        <div style={{ flex: "1 1 auto", minHeight: 0, overflowY: "auto", padding: "0 var(--space-inset-md) var(--space-inset-md)" }}>{children}</div>
      ) : (
        <div style={{ flex: "1 1 auto", minHeight: 0, overflowY: "auto", padding: "0 var(--space-inset-lg) var(--space-inset-md)", color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-sm)" }}>{body}</div>
      )}
      {footer ?? (
        <footer style={{ display: "flex", gap: "var(--space-inline-sm)", padding: "var(--space-inset-md) var(--space-inset-lg) var(--space-inset-lg)" }}>
          <Button variant="Ghost" size="MD" label={cancelLabel} style={{ flex: 1 }} />
          <Button variant="Primary" size="MD" label={confirmLabel} style={{ flex: 1 }} />
        </footer>
      )}
    </div>
  );
}
