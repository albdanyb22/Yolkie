"use client";

import { useRef } from "react";
import { CODE_LENGTH, codeDigits } from "../../../lib/fridge/signup";

export function CodeInput({ value, invalid, onChange }: { value: string; invalid: boolean; onChange: (next: string) => void }) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  function write(next: string, focusAt: number) {
    const clean = codeDigits(next);
    onChange(clean);
    refs.current[Math.min(focusAt, CODE_LENGTH - 1)]?.focus();
  }

  return (
    <div className="signup-code">
      {Array.from({ length: CODE_LENGTH }, (_, index) => {
        const filled = Boolean(value[index]);
        const focusedLook = !invalid && index === value.length;
        return (
          <input
            key={index}
            ref={(node) => {
              refs.current[index] = node;
            }}
            value={value[index] ?? ""}
            inputMode="numeric"
            autoComplete={index === 0 ? "one-time-code" : "off"}
            aria-label={`Digit ${index + 1} of ${CODE_LENGTH}`}
            aria-invalid={invalid || undefined}
            maxLength={index === 0 ? CODE_LENGTH : 1}
            onChange={(event) => {
              const digits = codeDigits(event.target.value);
              if (digits.length > 1) {
                write(digits, digits.length);
                return;
              }
              if (!digits) return;
              write(value.slice(0, index) + digits, index + 1);
            }}
            onKeyDown={(event) => {
              if (event.key !== "Backspace") return;
              event.preventDefault();
              const cut = filled ? index : index - 1;
              write(value.slice(0, Math.max(0, cut)), Math.max(0, cut));
            }}
            onPaste={(event) => {
              event.preventDefault();
              const pasted = codeDigits(event.clipboardData.getData("text"));
              write(value.slice(0, index) + pasted, index + pasted.length);
            }}
            className="signup-code-cell"
            style={{
              borderWidth: focusedLook || invalid ? "var(--border-width-2)" : "var(--border-hairline)",
              borderColor: invalid ? "var(--color-status-error-border)" : focusedLook ? "var(--color-action-primary)" : "var(--color-border-default)",
            }}
          />
        );
      })}
    </div>
  );
}
