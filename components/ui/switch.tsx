"use client";

import { useId, useState } from "react";

export const SWITCH_SELECTIONS = ["Off", "On"] as const;
export const SWITCH_STATES = ["Default", "Hover", "Focus", "Disabled"] as const;
export type SwitchSelection = (typeof SWITCH_SELECTIONS)[number];
export type SwitchState = (typeof SWITCH_STATES)[number];

export function Switch({
  selection = "Off",
  state = "Default",
  size = "MD",
  label = "Two-factor authentication",
  description = "Ask for a code from your authenticator app when you sign in.",
  showLabel = true,
  showDescription = false,
  onChange,
}: {
  selection?: SwitchSelection;
  state?: SwitchState;
  size?: "MD" | "LG";
  label?: string;
  description?: string;
  showLabel?: boolean;
  showDescription?: boolean;
  onChange?: (on: boolean) => void;
}) {
  const switchId = useId();
  const descriptionId = useId();
  const [focused, setFocused] = useState(false);
  const on = selection === "On";
  const disabled = state === "Disabled";
  const trackH = size === "LG" ? "var(--size-switch-track-lg)" : "var(--size-switch-track-md)";
  const trackW = size === "LG" ? "var(--size-control-lg)" : "var(--size-control-md)";
  const ring = state === "Focus" || (focused && state === "Default");
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "var(--space-inline-md)",
        width: "100%",
        minHeight: size === "LG" ? "var(--size-control-lg)" : "var(--size-control-md)",
        paddingBlock: "var(--space-stack-sm)",
        color: disabled ? "var(--color-text-disabled)" : "var(--color-text-primary)",
      }}
    >
      {showLabel ? (
        <span style={{ display: "flex", flex: 1, flexDirection: "column", gap: "var(--space-stack-xs)", minWidth: 0 }}>
          <label htmlFor={switchId} style={{ fontSize: "var(--font-size-body-sm)", fontWeight: "var(--font-weight-semibold)", cursor: disabled ? "not-allowed" : "pointer" }}>
            {label}
          </label>
          {showDescription ? (
            <span id={descriptionId} style={{ fontSize: "var(--font-size-body-xs)", color: "var(--color-text-secondary)" }}>
              {description}
            </span>
          ) : null}
        </span>
      ) : (
        <span />
      )}
      <button
        id={switchId}
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={showLabel ? undefined : label}
        aria-describedby={showDescription ? descriptionId : undefined}
        disabled={disabled}
        onClick={() => onChange?.(!on)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          display: "inline-flex",
          flexShrink: 0,
          alignItems: "center",
          width: trackW,
          height: trackH,
          margin: 0,
          paddingInline: "var(--spacing-4)",
          border: "none",
          borderRadius: "var(--radius-pill)",
          background: disabled ? "var(--color-background-muted)" : on ? "var(--color-action-primary)" : "var(--color-border-default)",
          justifyContent: on ? "flex-end" : "flex-start",
          boxShadow: ring ? "0 0 0 var(--border-focus-ring) var(--color-border-focus)" : "none",
          cursor: disabled ? "not-allowed" : "pointer",
        }}
      >
        <span
          aria-hidden="true"
          style={{
            width: "var(--size-icon-xs)",
            height: "var(--size-icon-xs)",
            borderRadius: "var(--radius-pill)",
            background: "var(--color-background-surface)",
          }}
        />
      </button>
    </div>
  );
}
