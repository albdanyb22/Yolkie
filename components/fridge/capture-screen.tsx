"use client";

import { useCallback, useState, type AnimationEvent } from "react";
import { go } from "../../lib/fridge/navigate";
import { captureMode, commitCapture, openingSheet, seedRows, type CaptureMode, type CaptureRow, type CaptureSheet } from "../../lib/fridge/capture";
import { useFridge } from "../../lib/fridge/store";
import { Button } from "../ui/button";
import { CameraScreen, GalleryScreen, PermissionScreen, ProcessingScreen, QualityScreen, ResultMessage } from "./capture-camera";
import { CaptureReview } from "./capture-review";
import { CaptureAddSheet, CaptureCheckSheet, CaptureEditSheet } from "./capture-sheets";
import "./capture-handoff.css";

function phaseFor(mode: CaptureMode): CaptureMode {
  if (mode === "edit-item" || mode === "check-item" || mode === "add-missed") return "review";
  return mode;
}

export function CaptureScreen({ state }: { state?: string }) {
  const mode = captureMode(state);
  const store = useFridge();
  const [phase, setPhase] = useState<CaptureMode>(() => phaseFor(mode));
  const [rows, setRows] = useState<CaptureRow[]>(() => seedRows(mode === "review-ready"));
  const [sheet, setSheet] = useState<CaptureSheet | null>(() => openingSheet(mode, seedRows(mode === "review-ready")));
  const [activeId, setActiveId] = useState<string>();
  const [askDiscard, setAskDiscard] = useState(false);
  const [hidden, setHidden] = useState(mode === "review-hidden-shelves");
  const [photo, setPhoto] = useState("/fridge/snap.jpg");
  const [leaving, setLeaving] = useState(false);
  const finishProcessing = useCallback(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPhase("review");
      return;
    }
    setLeaving(true);
  }, []);
  const finishHandoff = useCallback((event: AnimationEvent<HTMLDivElement>) => {
    if (event.animationName !== "ds-capture-in") return;
    setLeaving(false);
    setPhase("review");
  }, []);

  function leave() {
    go("/fridge");
  }

  function commit() {
    const result = commitCapture(rows);
    if (!result) return;
    result.kept.forEach((row) => store.save(row.id, row.patch));
    if (result.added.length > 0) store.add(result.added);
    result.removeIds.forEach((id) => store.remove(id));
    if (result.toast) store.setNotice(result.toast);
    go("/fridge");
  }

  function update(next: CaptureRow) {
    setRows((current) => current.map((row) => (row.id === next.id ? next : row)));
    setSheet(null);
  }

  const editing = rows.find((row) => row.id === sheet?.id);

  return (
    <>
      {phase === "permission" ? <PermissionScreen onAllow={() => setPhase("camera")} onSkip={leave} /> : null}
      {phase === "denied" ? <PermissionScreen denied onAllow={() => setPhase("camera")} onSkip={() => { setRows([]); setPhase("review"); setSheet({ kind: "add" }); }} /> : null}
      {phase === "gallery" ? <GalleryScreen onClose={leave} onPick={(src) => { setPhoto(src); setPhase("processing"); }} /> : null}
      {phase === "camera" ? <CameraScreen rows={rows} onClose={leave} onShoot={() => setPhase("processing")} /> : null}
      {phase === "quality-check" ? <QualityScreen rows={rows} photo={photo} onRetake={() => setPhase("camera")} onUse={() => setPhase("processing")} /> : null}
      {phase === "processing" ? (
        <div
          className={leaving ? "ds-capture-out" : undefined}
          style={leaving ? { position: "fixed", inset: 0, zIndex: 2 } : undefined}
        >
          <ProcessingScreen rows={rows} photo={photo} onCancel={leave} onDone={finishProcessing} />
        </div>
      ) : null}
      {phase === "nothing-detected" ? <ResultMessage title="We couldn't spot any food." primary="Retake" secondary="Add items manually" onPrimary={() => setPhase("camera")} onSecondary={() => { setRows([]); setPhase("review"); setSheet({ kind: "add" }); }} /> : null}
      {phase === "offline" ? (
        <div style={{ minHeight: "100dvh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "var(--space-stack-lg)", padding: "var(--space-inset-lg)", textAlign: "center", background: "var(--color-background-canvas)", fontFamily: "var(--font-jakarta), sans-serif" }}>
          <h1 style={{ margin: 0, fontSize: "var(--font-size-heading-sm)", fontWeight: "var(--font-weight-semibold)" }}>We&apos;ll read your photo when you&apos;re back online.</h1>
          <Button variant="Link" size="LG" label="Cancel" onClick={leave} />
        </div>
      ) : null}
      {phase === "review" || phase === "review-ready" || phase === "review-hidden-shelves" || leaving ? (
        <div className={leaving ? "ds-capture-in" : undefined} onAnimationEnd={finishHandoff}>
        <CaptureReview
          rows={rows}
          photo={photo}
          hiddenShelves={hidden || phase === "review-hidden-shelves"}
          activeId={activeId}
          askDiscard={askDiscard}
          onActive={setActiveId}
          onClose={() => setAskDiscard(true)}
          onDiscard={leave}
          onKeep={() => setAskDiscard(false)}
          onEdit={(id) => setSheet({ kind: "edit", id })}
          onCheck={(id) => setSheet({ kind: "check", id })}
          onDecide={(id, decision) => setRows((current) => current.map((row) => (row.id === id ? { ...row, decision } : row)))}
          onAdd={() => setSheet({ kind: "add" })}
          onAnotherPhoto={() => { setHidden(true); setPhase("camera"); }}
          onCommit={commit}
        />
        </div>
      ) : null}
      {sheet?.kind === "edit" && editing ? <CaptureEditSheet row={editing} onClose={() => setSheet(null)} onSave={update} onRemove={() => { setRows((current) => current.filter((row) => row.id !== editing.id)); setSheet(null); }} /> : null}
      {sheet?.kind === "check" && editing ? <CaptureCheckSheet row={editing} onClose={() => setSheet(null)} onConfirm={update} onRemove={() => { setRows((current) => current.filter((row) => row.id !== editing.id)); setSheet(null); }} /> : null}
      {sheet?.kind === "add" ? <CaptureAddSheet onClose={() => setSheet(null)} onAdd={(row) => { setRows((current) => [...current, row]); setSheet(null); }} /> : null}
    </>
  );
}
