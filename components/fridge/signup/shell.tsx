"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { isWideLayout, readLayoutMode, useLayoutMode } from "../../../lib/fridge/layout";
import { go } from "../../../lib/fridge/navigate";
import { ArrowLeftIcon } from "../../../lib/icons";
import { SIGNUP_STEPS } from "../../../lib/fridge/signup";
import { IconButton } from "../../ui/icon-button";
import { OnboardingProgress } from "./progress";
import "./signup-layout.css";

export const signupPage: CSSProperties = {
  height: "var(--vv-height, 100dvh)",
  display: "flex",
  flexDirection: "column",
  overflow: "hidden",
  background: "var(--gradient-onboarding)",
  color: "var(--color-text-primary)",
  fontFamily: "var(--font-jakarta), sans-serif",
};

export function YolkyLogo({ large = false }: { large?: boolean }) {
  return (
    <img
      src="/brand/yolky-logo-clean.svg"
      alt={large ? "Yolky" : ""}
      width={220}
      height={101}
      style={{ height: large ? "calc(var(--spacing-96) * 1.2 * 0.83)" : "calc(var(--spacing-32) * 1.2)", width: "auto" }}
    />
  );
}

export function SignupFooter({ children, hint = false }: { children: ReactNode; hint?: boolean }) {
  const wide = isWideLayout(useLayoutMode());
  return (
    <footer className="signup-actions">
      {children}
      {hint && wide ? <span className="signup-enter">press Enter ↵</span> : null}
    </footer>
  );
}

export function QuestionScreen({
  backHref,
  step,
  optional = false,
  title,
  helper,
  column = "stage",
  children,
  footer,
}: {
  backHref?: string;
  step?: number;
  optional?: boolean;
  title: string;
  helper?: string;
  column?: "stage" | "narrow";
  children?: ReactNode;
  footer: ReactNode;
}) {
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heading.current?.focus();
  }, [title]);

  useEffect(() => {
    function onKey(event: globalThis.KeyboardEvent) {
      if (!isWideLayout(readLayoutMode())) return;
      if (document.querySelector("[role=dialog]")) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (event.key === "Enter" && !event.shiftKey && !event.metaKey && !event.ctrlKey && !event.altKey) {
        if (target.closest("button, a, textarea")) return;
        const primary = document.querySelector<HTMLButtonElement>(".signup-actions .ds-button[data-variant='Primary']");
        if (!primary || primary.disabled) return;
        event.preventDefault();
        primary.click();
        return;
      }
      if (event.key === "Escape" || (event.altKey && event.key === "ArrowLeft")) {
        if (!backHref) return;
        event.preventDefault();
        go(backHref);
        return;
      }
      if (!/^[a-z]$/i.test(event.key) || event.metaKey || event.ctrlKey || event.altKey) return;
      if (target.closest("input, textarea, [role=radiogroup]")) return;
      const choice = document.querySelector<HTMLButtonElement>(`[data-signup-key="${event.key.toUpperCase()}"]`);
      if (!choice) return;
      event.preventDefault();
      choice.click();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [backHref]);

  const counter = optional ? "Optional" : step ? `${step} of ${SIGNUP_STEPS}` : "";
  const counterLabel = optional ? "Optional" : step ? `Step ${step} of ${SIGNUP_STEPS}` : undefined;

  return (
    <div className="signup-page" style={signupPage}>
      <header
        className="signup-header"
        style={{
          viewTransitionName: "signup-header",
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          minHeight: "var(--size-control-md)",
          padding: "var(--spacing-24) var(--spacing-20) var(--space-stack-xs) var(--space-inset-xs)",
        }}
      >
        {backHref ? (
          <IconButton variant="Ghost" size="MD" aria-label="Back" icon={<ArrowLeftIcon />} onClick={() => go(backHref)} />
        ) : (
          <span aria-hidden="true" style={{ width: "var(--size-control-md)" }} />
        )}
        <div className="signup-brand" style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)", pointerEvents: "none" }}>
          <YolkyLogo />
        </div>
        {counter ? (
          <p className="signup-count" aria-label={counterLabel} style={{ margin: 0, fontSize: "var(--font-size-body-sm)", fontWeight: "var(--font-weight-semibold)" }}>
            {counter}
          </p>
        ) : (
          <span aria-hidden="true" style={{ width: "var(--size-control-md)" }} />
        )}
      </header>
      {step || optional ? (
        <div className="signup-progress" style={{ viewTransitionName: "signup-progress" }}>
          <OnboardingProgress value={optional || step === SIGNUP_STEPS ? 1 : (step ?? 0) / SIGNUP_STEPS} />
        </div>
      ) : null}
      <div className="signup-stage">
        <div className="signup-column" data-width={column}>
          <main className="signup-question" style={{ viewTransitionName: "signup-question" }}>
            <h1 ref={heading} tabIndex={-1} className="signup-title">
              {title}
            </h1>
            {helper ? <p className="signup-helper">{helper}</p> : null}
            {children ? <div className="signup-answers">{children}</div> : null}
          </main>
          <div className="signup-footer" style={{ viewTransitionName: "signup-footer" }}>
            {footer}
          </div>
        </div>
      </div>
    </div>
  );
}
