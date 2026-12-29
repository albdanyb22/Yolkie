"use client";

import { useEffect, useRef, useState, type AnimationEvent, type ReactNode } from "react";
import { AlertIcon, CircleCheckIcon, CircleXIcon, CloseIcon, InfoIcon } from "../../lib/icons";
import { Button } from "./button";
import { IconButton } from "./icon-button";
import "./toast.css";

export const TOAST_TONES = ["Info", "Success", "Warning", "Error"] as const;
export type ToastTone = (typeof TOAST_TONES)[number];

const tonePaint: Record<ToastTone, { bg: string; color: string; icon: ReactNode }> = {
  Info: { bg: "var(--color-status-info-bg)", color: "var(--color-icon-info)", icon: <InfoIcon /> },
  Success: { bg: "var(--color-status-success-bg)", color: "var(--color-icon-success)", icon: <CircleCheckIcon /> },
  Warning: { bg: "var(--color-status-warning-bg)", color: "var(--color-icon-warning)", icon: <AlertIcon /> },
  Error: { bg: "var(--color-status-error-bg)", color: "var(--color-icon-error)", icon: <CircleXIcon /> },
};

export function Toast({
  tone = "Info",
  title = "Report published",
  body = "Everyone in the workspace can read it now.",
  showBody = true,
  actionLabel = "Undo",
  showAction = false,
  showClose = true,
  dismissAfter,
  onClose,
  onAction,
}: {
  tone?: ToastTone;
  title?: string;
  body?: string;
  showBody?: boolean;
  actionLabel?: string;
  showAction?: boolean;
  showClose?: boolean;
  dismissAfter?: number;
  onClose?: () => void;
  onAction?: () => void;
}) {
  const paint = tonePaint[tone];
  const [phase, setPhase] = useState<"in" | "out">("in");
  const finished = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  function finish() {
    if (finished.current) return;
    finished.current = true;
    onCloseRef.current?.();
  }

  function dismiss() {
    if (!onCloseRef.current || phase === "out") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return;
    }
    setPhase("out");
  }

  const dismissRef = useRef(dismiss);
  dismissRef.current = dismiss;

  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wait = dismissAfter ?? (onCloseRef.current ? (showAction ? 6000 : 4000) : 0);
    if (!wait) return;
    let timer = window.setTimeout(() => dismissRef.current(), wait);
    const node = root.current;
    function pause() {
      window.clearTimeout(timer);
    }
    function resume() {
      pause();
      timer = window.setTimeout(() => dismissRef.current(), wait);
    }
    node?.addEventListener("mouseenter", pause);
    node?.addEventListener("mouseleave", resume);
    node?.addEventListener("focusin", pause);
    node?.addEventListener("focusout", resume);
    return () => {
      pause();
      node?.removeEventListener("mouseenter", pause);
      node?.removeEventListener("mouseleave", resume);
      node?.removeEventListener("focusin", pause);
      node?.removeEventListener("focusout", resume);
    };
  }, [dismissAfter, showAction]);

  function onAnimationEnd(event: AnimationEvent<HTMLDivElement>) {
    if (phase === "out" && event.animationName === "ds-toast-out") finish();
  }

  return (
    <div
      ref={root}
      className="ds-toast"
      data-phase={phase}
      onAnimationEnd={onAnimationEnd}
      style={{
        display: "flex",
        alignItems: showBody || showAction ? "flex-start" : "center",
        gap: "var(--space-inline-md)",
        width: "min(100%, 25rem)",
        padding: "var(--space-inset-md)",
        borderRadius: "var(--radius-control)",
        background: paint.bg,
        boxShadow: "var(--elevation-3)",
      }}
    >
      <span style={{ color: paint.color, display: "flex", flexShrink: 0, alignItems: "center" }}>{paint.icon}</span>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: "var(--space-stack-xs)", minWidth: 0 }}>
        <strong style={{ fontSize: "var(--font-size-body-sm)", fontWeight: "var(--font-weight-semibold)", color: "var(--color-text-primary)" }}>{title}</strong>
        {showBody ? <p style={{ margin: 0, fontSize: "var(--font-size-body-xs)", color: "var(--color-text-secondary)" }}>{body}</p> : null}
        {showAction ? <Button variant="Link" size="SM" label={actionLabel} onClick={onAction} /> : null}
      </div>
      {showClose ? <IconButton variant="Ghost" size="SM" aria-label="Close" icon={<CloseIcon />} onClick={dismiss} /> : null}
    </div>
  );
}
