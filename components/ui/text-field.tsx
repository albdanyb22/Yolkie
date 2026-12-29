"use client";

import { useId, useState } from "react";
import { fieldChrome, fieldHeight, type FieldSize, type FieldState } from "../../lib/field-input";

export const TEXT_FIELD_STATES = ["Default", "Hover", "Filled", "Error", "Disabled", "Focus", "Typing"] as const;
export type TextFieldState = (typeof TEXT_FIELD_STATES)[number];

export function TextField({
  state = "Default",
  size = "MD",
  label = "Email address",
  showLabel = true,
  required = false,
  value = "you@example.com",
  helperText = "We'll only use this to send receipts.",
  showHelper = true,
  leadingIcon = false,
  trailingIcon = false,
  onChange,
  onBlur,
}: {
  state?: TextFieldState;
  size?: FieldSize;
  label?: string;
  showLabel?: boolean;
  required?: boolean;
  value?: string;
  helperText?: string;
  showHelper?: boolean;
  leadingIcon?: boolean;
  trailingIcon?: boolean;
  onChange?: (value: string) => void;
  onBlur?: () => void;
}) {
  const inputId = useId();
  const helperId = useId();
  const [focused, setFocused] = useState(false);
  const live = onChange && focused && state !== "Error" && state !== "Disabled" ? "Focus" : state;
  const chrome = fieldChrome(live as FieldState);
  const specimenEmpty = !onChange && (state === "Default" || state === "Hover" || state === "Focus");
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)", width: "100%" }}>
      {showLabel ? (
        <label htmlFor={inputId} style={{ fontSize: "var(--font-size-body-sm)", fontWeight: "var(--font-weight-semibold)", color: "var(--color-text-primary)" }}>
          {label}
          {required ? <span style={{ color: "var(--color-status-error-text)" }}> *</span> : null}
        </label>
      ) : null}
      <span
        style={{
          display: "flex",
          alignItems: "center",
          gap: "var(--space-inline-sm)",
          height: fieldHeight(size),
          paddingInline: "var(--space-inset-md)",
          borderRadius: "var(--radius-control)",
          borderStyle: "solid",
          borderWidth: chrome.borderWidth,
          borderColor: chrome.borderColor,
          background: chrome.background,
          color: chrome.color,
          boxShadow: chrome.boxShadow,
        }}
      >
        {leadingIcon ? <span aria-hidden="true" style={{ width: "var(--size-icon-md)", height: "var(--size-icon-md)", background: "currentColor", opacity: "var(--opacity-40)", borderRadius: "var(--radius-pill)" }} /> : null}
        <input
          id={inputId}
          value={value}
          required={required}
          disabled={state === "Disabled"}
          readOnly={!onChange}
          aria-invalid={state === "Error" ? true : undefined}
          aria-describedby={showHelper ? helperId : undefined}
          aria-label={showLabel ? undefined : label}
          onChange={(event) => onChange?.(event.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            onBlur?.();
          }}
          style={{
            flex: 1,
            minWidth: 0,
            border: "none",
            padding: 0,
            background: "transparent",
            color: specimenEmpty ? "var(--color-text-tertiary)" : chrome.color,
            font: "inherit",
            fontSize: "var(--font-size-body-sm)",
            outline: "none",
          }}
        />
        {trailingIcon ? <span aria-hidden="true" style={{ width: "var(--size-icon-md)", height: "var(--size-icon-md)" }} /> : null}
      </span>
      {showHelper ? (
        <span id={helperId} style={{ fontSize: "var(--font-size-body-xs)", color: state === "Error" ? "var(--color-status-error-text)" : "var(--color-text-secondary)" }}>
          {helperText}
        </span>
      ) : null}
    </div>
  );
}
