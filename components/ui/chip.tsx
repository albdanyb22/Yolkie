import type { ReactNode } from "react";
import { CheckIcon, CloseIcon } from "../../lib/icons";

export const CHIP_STATES = ["Default", "Hover", "Focus", "Disabled"] as const;
export type ChipState = (typeof CHIP_STATES)[number];

export function Chip({
  selected = "False",
  state = "Default",
  label = "Filter",
  showLeadingIcon = false,
  showRemove = false,
  trailing,
  block = false,
  onClick,
  role,
  "aria-checked": ariaChecked,
  "aria-label": ariaLabel,
}: {
  selected?: "False" | "True";
  state?: ChipState;
  label?: string;
  showLeadingIcon?: boolean;
  showRemove?: boolean;
  trailing?: ReactNode;
  block?: boolean;
  onClick?: () => void;
  role?: "radio" | "checkbox";
  "aria-checked"?: boolean;
  "aria-label"?: string;
}) {
  const on = selected === "True";
  const disabled = state === "Disabled";
  const interactive = Boolean(onClick || role);
  const style = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: block ? "flex-start" : "center",
    gap: "var(--space-inline-sm)",
    width: block ? "100%" : "max-content",
    flexShrink: block ? undefined : 0,
    whiteSpace: "nowrap",
    height: block ? "var(--size-control-md)" : "var(--size-control-sm)",
    paddingInline: "var(--space-inset-sm)",
    borderRadius: block ? "var(--radius-control)" : "var(--radius-pill)",
    border: `${on ? "var(--border-emphasis)" : "var(--border-hairline)"} solid ${on ? "var(--color-border-brand)" : "var(--color-border-default)"}`,
    background: disabled ? "var(--color-background-subtle)" : on ? "var(--color-action-on-action)" : state === "Hover" ? "var(--color-background-brand-subtle)" : "var(--color-background-surface)",
    color: disabled ? "var(--color-text-disabled)" : on ? "var(--color-text-brand)" : "var(--color-text-secondary)",
    boxShadow: state === "Focus" ? "0 0 0 var(--border-focus-ring) var(--color-border-focus)" : "none",
    fontSize: "var(--font-size-body-sm)",
    fontWeight: "var(--font-weight-semibold)",
    cursor: disabled ? "not-allowed" : interactive ? "pointer" : "default",
  };
  const body = (
    <>
      {showLeadingIcon && on ? <CheckIcon size="var(--size-icon-sm)" /> : null}
      {label}
      {trailing}
      {showRemove ? <CloseIcon /> : null}
    </>
  );
  if (!interactive && ariaLabel) {
    return (
      <span role="img" aria-label={ariaLabel} style={style}>
        <span aria-hidden="true">{body}</span>
      </span>
    );
  }
  if (!interactive) return <span style={style}>{body}</span>;
  return (
    <button type="button" role={role} aria-label={ariaLabel} aria-checked={role ? (ariaChecked ?? on) : undefined} disabled={disabled} onClick={disabled ? undefined : onClick} style={style}>
      {body}
    </button>
  );
}
