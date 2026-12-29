"use client";

import { useRef } from "react";
import { SHOPPING_DAYS } from "../../../lib/fridge/signup";

export function DayPicker({ value, onChange }: { value: string | null; onChange: (id: (typeof SHOPPING_DAYS)[number]["id"]) => void }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const selected = SHOPPING_DAYS.findIndex((day) => day.id === value);

  function move(delta: number) {
    const start = selected < 0 ? 0 : selected;
    const next = (start + delta + SHOPPING_DAYS.length) % SHOPPING_DAYS.length;
    onChange(SHOPPING_DAYS[next].id);
    refs.current[next]?.focus();
  }

  return (
    <div
      role="radiogroup"
      aria-label="Shopping day"
      onKeyDown={(event) => {
        if (event.key === "ArrowRight" || event.key === "ArrowDown") {
          event.preventDefault();
          move(selected < 0 ? 0 : 1);
        }
        if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
          event.preventDefault();
          move(selected < 0 ? 0 : -1);
        }
      }}
      className="signup-days"
    >
      {SHOPPING_DAYS.map((day, index) => {
        const on = day.id === value;
        return (
          <button
            key={day.id}
            ref={(node) => {
              refs.current[index] = node;
            }}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={day.id}
            tabIndex={on || (selected < 0 && index === 0) ? 0 : -1}
            onClick={() => onChange(day.id)}
            className="signup-day"
            style={{
              borderColor: on ? "var(--color-action-primary)" : "var(--color-border-default)",
              background: on ? "var(--color-action-primary)" : "var(--color-background-surface)",
              color: on ? "var(--color-accent-default)" : "var(--color-text-primary)",
            }}
          >
            {day.short}
          </button>
        );
      })}
    </div>
  );
}
