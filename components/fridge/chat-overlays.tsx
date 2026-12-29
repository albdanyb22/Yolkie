"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Button } from "../ui/button";
import { BottomSheet } from "../ui/bottom-sheet";
import { Dialog } from "../ui/dialog";
import { ListItem } from "../ui/list-item";
import { MenuItem } from "../ui/menu-item";
import type { ChatDialog, Thread } from "../../lib/fridge/chat";
import { REPORT_REASONS } from "../../lib/fridge/chat";
import { SheetOverlay } from "./sheet-overlay";

const scrim = "color-mix(in srgb, var(--color-background-inverse) calc(var(--opacity-scrim) * 100%), transparent)";

export function ChatMenu({ role, wide = false, onHanded, onNoShow, onCancel, onReport, onPickedUp }: { role: Thread["role"]; wide?: boolean; onHanded: () => void; onNoShow: () => void; onCancel: () => void; onReport: () => void; onPickedUp?: () => void }) {
  const report = { label: wide ? "Report a problem" : "Report", run: onReport };
  const pickedUp = wide && onPickedUp ? [{ label: "I picked it up", run: onPickedUp }] : [];
  const items = role === "giver"
    ? [
        { label: "Mark as handed over", run: onHanded },
        { label: "Didn't show up", run: onNoShow },
        report,
      ]
    : [
        ...pickedUp,
        { label: "Cancel pickup", run: onCancel },
        report,
      ];
  return (
    <div role="menu" style={{ position: "absolute", top: "100%", right: "var(--space-inset-md)", zIndex: 5, width: "min(100%, var(--size-dialog-sm))", padding: "var(--space-inset-sm)", borderRadius: "var(--radius-card)", background: "var(--color-background-surface)", boxShadow: "var(--elevation-4)" }}>
      {items.map((item) => (
        <MenuItem key={item.label} label={item.label} onClick={item.run} />
      ))}
    </div>
  );
}

export function ChatDialogs({ kind, thread, onOffer, onKeep, onRemove, onCancelPickup }: { kind: ChatDialog; thread: Thread; onOffer: () => void; onKeep: () => void; onRemove: () => void; onCancelPickup: () => void }) {
  const copy = dialogCopy(kind, thread);
  return (
    <Overlay>
      <Dialog size="SM" showClose={false} title={copy.title} body={copy.body} confirmLabel={copy.confirm} cancelLabel={copy.cancel} onConfirm={copy.confirmRun} onCancel={copy.cancelRun} />
    </Overlay>
  );

  function dialogCopy(next: ChatDialog, item: Thread) {
    if (next === "no-show") {
      return { title: `${item.neighbor} didn't show up?`, body: `Offer the ${item.shortName} to the next neighbor waiting for it. Your points stay at 30 until a handoff is confirmed.`, confirm: `Offer it to ${item.nextNeighbor ?? "the next neighbor"}`, cancel: "Keep waiting", confirmRun: onOffer, cancelRun: onKeep };
    }
    if (next === "no-one") {
      return { title: `${item.neighbor} didn't show up?`, body: `No one else is waiting for the ${item.shortName}. Keep the post open for other neighbors, or remove it. Your points stay at 30.`, confirm: "Keep post open", cancel: "Remove post", confirmRun: onKeep, cancelRun: onRemove };
    }
    return { title: "Cancel this pickup?", body: `${item.neighbor} will be told, and the ${item.shortName} goes to the next neighbor in line.`, confirm: "Keep my pickup", cancel: "Cancel pickup", confirmRun: onKeep, cancelRun: onCancelPickup };
  }
}

export function ConfirmSheet({ neighbor, modal = false, onOk, onReport, onClose }: { neighbor: string; modal?: boolean; onOk: () => void; onReport: () => void; onClose: () => void }) {
  return (
    <SheetOverlay onClose={onClose} modal={modal}>
      {(close) => (
      <BottomSheet
        title="Everything OK with the handoff?"
        body={`Confirm only after you have received the food. ${neighbor} gets 10 points when everything is OK.`}
        onClose={close}
        footer={
          <footer style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)", padding: "var(--space-inset-md) var(--space-inset-lg) var(--space-inset-lg)" }}>
            <Button variant="Primary" size="MD" label="Everything OK" onClick={onOk} />
            <Button variant="Secondary" size="MD" label="Report a problem" onClick={onReport} />
          </footer>
        }
      />
      )}
    </SheetOverlay>
  );
}

export function ReportView({ mode, reason, onReason, onSend, onCancel, onBack }: { mode: "list" | "received"; reason: string | null; onReason: (reason: string) => void; onSend: () => void; onCancel: () => void; onBack: () => void }) {
  if (mode === "received") {
    return (
      <main style={{ flex: 1, minHeight: 0, overflowY: "auto", display: "flex", flexDirection: "column", gap: "var(--space-stack-md)", padding: "var(--space-inset-lg)" }}>
        <h2 style={{ margin: 0, fontSize: "var(--font-size-heading-sm)", fontWeight: "var(--font-weight-semibold)", color: "var(--color-text-primary)" }}>Thanks for letting us know.</h2>
        <p style={{ margin: 0, color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-base)" }}>We&apos;ll review your report and contact you if we need more details.</p>
        <p style={{ margin: 0, color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-base)" }}>If you&apos;re worried about immediate safety, contact local emergency services.</p>
        <div style={{ marginTop: "auto" }}>
          <Button variant="Primary" size="MD" label="Back to chat" onClick={onBack} style={{ width: "100%" }} />
        </div>
      </main>
    );
  }
  return (
    <main style={{ flex: 1, minHeight: 0, overflowY: "auto", display: "flex", flexDirection: "column", gap: "var(--space-stack-md)", padding: "var(--space-inset-lg)" }}>
      <div>
        <h2 style={{ margin: 0, fontSize: "var(--font-size-heading-sm)", fontWeight: "var(--font-weight-semibold)", color: "var(--color-text-primary)" }}>What happened?</h2>
        <p style={{ margin: "var(--space-stack-sm) 0 0", color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-sm)" }}>Choose the reason that best describes the handoff. Your report is private.</p>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)" }}>
        {REPORT_REASONS.map((item) => (
          <div key={item} style={{ border: "var(--border-hairline) solid var(--color-border-subtle)", borderRadius: "var(--radius-card)", overflow: "hidden" }}>
            <button type="button" onClick={() => onReason(item)} style={{ display: "block", width: "100%", padding: 0, border: "none", background: "transparent", textAlign: "left", cursor: "pointer", color: "inherit", font: "inherit" }}>
              <ListItem lines="One" state={reason === item ? "Selected" : "Default"} title={item} showAvatar={false} showMeta={false} showChevron />
            </button>
          </div>
        ))}
      </div>
      <p style={{ margin: 0, color: "var(--color-text-tertiary)", fontSize: "var(--font-size-body-xs)" }}>Reporting a problem does not award handoff points.</p>
      <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)" }}>
        <Button variant="Primary" size="LG" label="Send report" disabled={!reason} onClick={onSend} />
        <Button variant="Secondary" size="LG" label="Cancel" onClick={onCancel} />
      </div>
    </main>
  );
}

export function HandoffScreen({ neighbor, shortName, points, onDone }: { neighbor: string; shortName: string; points: number; onDone: () => void }) {
  const [shown, setShown] = useState(points);
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const from = Math.max(0, points - 10);
    if (reduced) {
      setShown(points);
      return;
    }
    setShown(from);
    const duration = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--motion-duration-count")) || 600;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      setShown(Math.round(from + (points - from) * progress));
      if (progress < 1) frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [points]);
  return (
    <main className="ds-fade-in" style={{ height: "var(--vv-height, 100dvh)", display: "flex", flexDirection: "column", justifyContent: "center", gap: "var(--space-stack-lg)", padding: "var(--space-inset-lg)", background: "var(--color-background-canvas)", textAlign: "center", fontFamily: "var(--font-jakarta), sans-serif" }}>
      <p style={{ margin: 0, fontSize: "var(--font-size-heading-2xl)", fontWeight: "var(--font-weight-semibold)", color: "var(--color-text-brand)" }}>+10</p>
      <h1 style={{ margin: 0, fontSize: "var(--font-size-heading-xl)", fontWeight: "var(--font-weight-semibold)", color: "var(--color-text-primary)" }}>Handoff confirmed</h1>
      <p style={{ margin: 0, color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-base)" }}>{neighbor} got your {shortName}. You kept it from going to waste.</p>
      <p style={{ margin: 0, color: "var(--color-text-primary)", fontSize: "var(--font-size-body-base)", fontWeight: "var(--font-weight-semibold)" }}>Your points: {shown}</p>
      <Button variant="Primary" size="MD" label="Back to my fridge" onClick={onDone} style={{ width: "100%", marginTop: "auto" }} />
    </main>
  );
}

function Overlay({ children, align = "center" }: { children: ReactNode; align?: "center" | "end" }) {
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 20, display: "flex", flexDirection: "column", justifyContent: align === "end" ? "flex-end" : "center", padding: align === "end" ? 0 : "var(--space-inset-lg)", background: scrim }}>
      {children}
    </div>
  );
}
