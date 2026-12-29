import type { ReactNode } from "react";
import { CheckIcon, ChevronRightIcon } from "../../lib/icons";
import { Kbd } from "./kbd";

export const MENU_ITEM_STATES = ["Default", "Hover", "Focus", "Selected", "Disabled"] as const;

export function MenuItem({
  state = "Default",
  label = "Rename",
  shortcut = "⌘R",
  showShortcut = false,
  leadingIcon = false,
  checked = false,
  submenu = false,
  icon,
  trailing,
  tone = "default",
  ariaLabel,
  ariaCurrent,
  navigation = false,
  onClick,
}: {
  state?: (typeof MENU_ITEM_STATES)[number];
  label?: string;
  shortcut?: string;
  showShortcut?: boolean;
  leadingIcon?: boolean;
  checked?: boolean;
  submenu?: boolean;
  icon?: ReactNode;
  trailing?: ReactNode;
  tone?: "default" | "danger";
  ariaLabel?: string;
  ariaCurrent?: "page" | undefined;
  navigation?: boolean;
  onClick?: () => void;
}) {
  const disabled = state === "Disabled";
  const style = {
    display: "flex",
    alignItems: "center",
    gap: "var(--space-inline-sm)",
    width: onClick ? "100%" : undefined,
    minHeight: "var(--size-control-sm)",
    paddingInline: "var(--space-inset-sm)",
    border: onClick ? "none" : undefined,
    borderRadius: "var(--radius-control-sm)",
    background: state === "Selected" ? "var(--color-background-muted)" : state === "Hover" ? "var(--color-background-subtle)" : "transparent",
    color: disabled ? "var(--color-text-disabled)" : tone === "danger" ? "var(--color-status-error-text)" : "var(--color-text-primary)",
    boxShadow: state === "Focus" ? "0 0 0 var(--border-focus-ring) var(--color-border-focus)" : "none",
    font: onClick ? "inherit" : undefined,
    fontSize: "var(--font-size-body-sm)",
    whiteSpace: "nowrap",
    textAlign: "left" as const,
    cursor: onClick && !disabled ? "pointer" : undefined,
  };
  const content = (
    <>
      {checked || icon || leadingIcon ? (
        <span aria-hidden="true" style={{ width: "var(--size-icon-md)", display: "inline-flex", justifyContent: "center", flexShrink: 0 }}>
          {checked ? <CheckIcon /> : icon ? icon : <span style={{ width: "var(--size-dot-sm)", height: "var(--size-dot-sm)", borderRadius: "var(--radius-pill)", background: "currentColor" }} />}
        </span>
      ) : null}
      <span data-menu-label="" style={{ flex: 1 }}>{label}</span>
      {trailing ? <span data-menu-trailing="">{trailing}</span> : null}
      {showShortcut ? <Kbd size="SM" keyLabel={shortcut} /> : null}
      {submenu ? <ChevronRightIcon /> : null}
    </>
  );
  if (onClick) {
    return (
      <button type="button" role={navigation ? undefined : "menuitem"} aria-label={ariaLabel} aria-current={ariaCurrent} disabled={disabled} onClick={onClick} style={style}>
        {content}
      </button>
    );
  }
  return (
    <div role="menuitem" aria-disabled={disabled} style={style}>
      {content}
    </div>
  );
}
