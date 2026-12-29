"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import "../ui/sheet.css";

const FOCUSABLE = "button, a, input, textarea, select, [tabindex]:not([tabindex='-1'])";

export function SheetOverlay({ onClose, modal = false, children }: { onClose: () => void; modal?: boolean; children: (close: () => void) => ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<"in" | "out">("in");
  const drag = useRef<{ y: number; moved: number } | null>(null);

  function close() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onClose();
      return;
    }
    setPhase("out");
  }

  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const panel = node;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    panel.querySelector<HTMLElement>("[class*='ds-sheet'], .ds-dialog")?.querySelector<HTMLElement>(FOCUSABLE)?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }
      if (event.key !== "Tab") return;
      const items = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((item) => !item.hasAttribute("disabled"));
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      previous?.focus();
    };
  }, []);

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    const target = event.target;
    if (!(target instanceof Element) || !target.closest("[data-sheet-grab]")) return;
    drag.current = { y: event.clientY, moved: 0 };
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (!drag.current) return;
    drag.current.moved = Math.max(0, event.clientY - drag.current.y);
  }

  function onPointerUp() {
    if (drag.current && drag.current.moved > 80) close();
    drag.current = null;
  }

  return (
    <div ref={root} className={modal ? "sheet-modal" : undefined} style={{ position: "fixed", inset: 0, zIndex: 5, display: "flex", alignItems: "flex-end" }}>
      <button
        type="button"
        aria-label="Close"
        className={phase === "out" ? "ds-scrim-out" : "ds-scrim-in"}
        onClick={close}
        style={{ position: "absolute", inset: 0, padding: 0, border: "none", background: "color-mix(in srgb, var(--color-background-inverse) calc(var(--opacity-scrim) * 100%), transparent)", cursor: "pointer" }}
      />
      <div
        className={modal ? "ds-dialog" : phase === "out" ? "ds-sheet-out" : "ds-sheet-in"}
        data-phase={modal ? phase : undefined}
        onAnimationEnd={(event) => {
          if (event.animationName === "ds-sheet-out" || (modal && phase === "out" && event.animationName === "ds-fade-out")) onClose();
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        style={{ position: "relative", zIndex: 1, width: "100%", maxHeight: "90dvh" }}
      >
        {children(close)}
      </div>
    </div>
  );
}
