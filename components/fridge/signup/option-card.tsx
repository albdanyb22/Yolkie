"use client";

import { useRef, type KeyboardEvent } from "react";
import { CheckIcon } from "../../../lib/icons";
import { letterFor } from "../../../lib/fridge/signup";

export type Choice = { id: string; label: string; support?: string };

export function OptionGroup({
  label,
  options,
  value,
  showKeys = false,
  onChange,
}: {
  label: string;
  options: readonly Choice[];
  value: string | null;
  showKeys?: boolean;
  onChange: (id: string) => void;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const selected = options.findIndex((item) => item.id === value);

  function move(delta: number) {
    const start = selected < 0 ? 0 : selected;
    const next = (start + delta + options.length) % options.length;
    onChange(options[next].id);
    refs.current[next]?.focus();
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      event.preventDefault();
      move(selected < 0 ? 0 : 1);
      return;
    }
    if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      event.preventDefault();
      move(selected < 0 ? 0 : -1);
      return;
    }
    if (!/^[a-z]$/i.test(event.key)) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const index = event.key.toUpperCase().charCodeAt(0) - 65;
    if (!options[index]) return;
    event.preventDefault();
    onChange(options[index].id);
    refs.current[index]?.focus();
  }

  return (
    <div role="radiogroup" aria-label={label} onKeyDown={onKeyDown} style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)" }}>
      {options.map((option, index) => {
        const on = option.id === value;
        return (
          <button
            key={option.id}
            ref={(node) => {
              refs.current[index] = node;
            }}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on || (selected < 0 && index === 0) ? 0 : -1}
            data-signup-key={showKeys ? letterFor(index) : undefined}
            onClick={() => onChange(option.id)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "var(--space-inline-md)",
              width: "100%",
              textAlign: "left",
              padding: "var(--space-inset-sm) var(--space-inset-md)",
              borderRadius: "var(--radius-control)",
              borderStyle: "solid",
              borderWidth: on ? "var(--border-width-2)" : "var(--border-hairline)",
              borderColor: on ? "var(--color-action-primary)" : "var(--color-border-default)",
              background: "var(--color-background-surface)",
              color: "var(--color-text-primary)",
              fontFamily: "inherit",
              cursor: "pointer",
            }}
          >
            {showKeys ? <Key letter={letterFor(index)} selected={on} /> : null}
            <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: "var(--spacing-2)" }}>
              <span style={{ fontSize: "var(--font-size-body-base)", fontWeight: "var(--font-weight-semibold)" }}>{option.label}</span>
              {option.support ? <span style={{ fontSize: "var(--font-size-body-xs)" }}>{option.support}</span> : null}
            </span>
            {on ? (
              <span style={{ color: "var(--color-icon-primary)" }}>
                <CheckIcon size="var(--size-icon-md)" />
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

function Key({ letter, selected }: { letter: string; selected: boolean }) {
  return (
    <span
      aria-hidden="true"
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: "var(--size-control-xs)",
        height: "var(--size-control-xs)",
        flexShrink: 0,
        borderRadius: "var(--radius-control-sm)",
        borderStyle: "solid",
        borderWidth: selected ? "var(--border-width-0)" : "var(--border-hairline)",
        borderColor: "var(--color-border-default)",
        background: selected ? "var(--color-action-primary)" : "transparent",
        color: selected ? "var(--color-accent-default)" : "var(--color-text-primary)",
        fontSize: "var(--font-size-body-xs)",
        fontWeight: "var(--font-weight-semibold)",
      }}
    >
      {letter}
    </span>
  );
}
