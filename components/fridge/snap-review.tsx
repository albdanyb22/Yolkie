"use client";

import { useEffect, useRef, useState } from "react";
import { go, goReplace } from "../../lib/fridge/navigate";
import { commitCapture, seedRows, type CaptureRow } from "../../lib/fridge/capture";
import { isWideLayout, useLayoutMode } from "../../lib/fridge/layout";
import { armSnap, armedSnap, clearSession, patchSession, rememberRows, SNAP, type ArmedSnap } from "../../lib/fridge/snap-session";
import { useFridge } from "../../lib/fridge/store";
import { Banner } from "../ui/banner";
import { Button } from "../ui/button";
import { Dialog } from "../ui/dialog";
import { Loader } from "../ui/loader";
import { CaptureScreen } from "./capture-screen";
import { CaptureFrame } from "./capture-frame";
import { useChrome } from "./chrome";
import { SnapModal } from "./snap-modal";
import { SnapAddPanel, SnapEditPanel } from "./snap-panels";
import { ReviewList, reviewBlocks } from "./snap-rows";

type View = "processing" | "review" | "offline" | "fail" | "empty";
type Sheet = { kind: "edit" | "add"; id?: string };

export function SnapRoute({ phase }: { phase?: string }) {
  const mode = useLayoutMode();
  if (mode === "mobile") return <CaptureScreen state="review" />;
  return <DesktopSnap phase={phase} />;
}

function DesktopSnap({ phase }: { phase?: string }) {
  const mode = useLayoutMode();
  const store = useFridge();
  const { setActions } = useChrome();
  const [armed, setArmed] = useState<ArmedSnap | null>(null);
  const [view, setView] = useState<View>(phase === "processing" ? "processing" : "review");
  const [rows, setRows] = useState<CaptureRow[]>([]);
  const [active, setActive] = useState<string>();
  const [hover, setHover] = useState<string>();
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [askDiscard, setAskDiscard] = useState(false);
  const [again, setAgain] = useState<"choose" | "phone" | "upload" | null>(null);

  useEffect(() => {
    const live = armedSnap() ?? armSnap({ photo: "/fridge/snap.jpg", source: "phone", flags: { demo: false, quality: false, empty: false, hidden: false, fail: false, offline: false } });
    setArmed(live);
    setRows(live.flags.empty ? [] : live.rows.length > 0 ? live.rows : seedRows());
    if (live.flags.offline) setView("offline");
  }, []);

  useEffect(() => {
    if (rows.length > 0) rememberRows(rows);
  }, [rows]);

  useEffect(() => {
    if (view === "processing") {
      setActions(<Button variant="Secondary" size="SM" label="Cancel" onClick={() => setAskDiscard(true)} />);
      return () => setActions(null);
    }
    setActions(null);
    return () => setActions(null);
  }, [setActions, view]);

  useEffect(() => {
    if (mode === "mobile") return;
    if (!sheet) {
      delete document.documentElement.dataset.panel;
      return;
    }
    document.documentElement.dataset.panel = isWideLayout(mode) ? "push" : "overlay";
    return () => {
      delete document.documentElement.dataset.panel;
    };
  }, [mode, sheet]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (sheet) setSheet(null);
      else if (askDiscard) setAskDiscard(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [askDiscard, sheet]);

  function finishRead() {
    const live = armedSnap();
    if (live?.flags.fail) {
      setView("fail");
      return;
    }
    if (live?.flags.empty || (live && live.rows.length === 0)) {
      setView("empty");
      return;
    }
    patchSession("review");
    setView("review");
    if (phase === "processing") goReplace("/capture/review");
  }

  function commit() {
    const result = commitCapture(rows);
    if (!result) return;
    result.kept.forEach((row) => store.save(row.id, row.patch));
    if (result.added.length > 0) store.add(result.added);
    result.removeIds.forEach((id) => store.remove(id));
    if (result.toast) store.setNotice(result.toast);
    clearSession();
    go("/fridge");
  }

  function discard() {
    clearSession();
    go("/fridge");
  }

  const highlight = hover ?? active;
  const left = reviewBlocks(rows);
  const editing = rows.find((row) => row.id === sheet?.id);
  const photo = armed?.photo ?? "/fridge/snap.jpg";
  const room = (armed?.photos ?? 1) < SNAP.maxPhotos;

  return (
    <div className="snap-review">
      {view === "processing" ? <ProcessingView rows={armed?.flags.empty ? [] : rows} photo={photo} onDone={finishRead} /> : null}
      {view === "offline" ? <Edge title="We'll read your photo when you're back online." primary="Try again" onPrimary={() => setView("processing")} secondary="Cancel" onSecondary={discard} /> : null}
      {view === "fail" ? <Edge title="We couldn't read that photo." primary="Try again" onPrimary={() => setView("processing")} secondary="Cancel" onSecondary={discard} /> : null}
      {view === "empty" ? <Edge title="We couldn't spot any food." primary="Retake" onPrimary={() => setAgain("choose")} secondary="Add items manually" onSecondary={() => { setRows([]); setView("review"); setSheet({ kind: "add" }); }} /> : null}
      {view === "review" ? (
        <>
          <div className="snap-review-grid">
            <div className="snap-photo">
              <CaptureFrame
                rows={rows}
                src={photo}
                boxes={rows.filter((row) => row.box).length}
                activeId={highlight}
                onMarker={(id) => {
                  setActive(id);
                  document.getElementById(`capture-${id}`)?.scrollIntoView({ block: "center" });
                }}
                onMarkerHover={setHover}
              />
              <p style={{ margin: 0, color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-xs)" }}>{armed?.source === "upload" ? "Uploaded from your computer · Tue 6 Oct" : "Taken on your phone · Tue 6 Oct, 7:02 pm"}</p>
              <span style={{ display: "flex", gap: "var(--space-inline-sm)" }}>
                <Button variant="Secondary" size="SM" label="Retake on phone" disabled={!room} onClick={() => setAgain("phone")} />
                <Button variant="Secondary" size="SM" label="Upload another photo" disabled={!room} onClick={() => setAgain("upload")} />
              </span>
              <p style={{ margin: 0, color: "var(--color-text-tertiary)", fontSize: "var(--font-size-body-xs)" }}>We delete the photo after reading it.</p>
              {armed?.flags.hidden ? <Banner tone="Warning" message="Some shelves look hidden." actionLabel="Add another photo" showClose={false} onAction={() => room && setAgain("choose")} /> : null}
            </div>
            <ReviewList
              rows={rows}
              activeId={highlight}
              onActive={setActive}
              onEdit={(id) => setSheet({ kind: "edit", id })}
              onDecide={(id, decision) => setRows((current) => current.map((row) => (row.id === id ? { ...row, decision } : row)))}
              onResolve={(next) => setRows((current) => current.map((row) => (row.id === next.id ? next : row)))}
              onRemove={(id) => setRows((current) => current.filter((row) => row.id !== id))}
              onAdd={() => setSheet({ kind: "add" })}
            />
          </div>
          <footer className="snap-bar">
            <p style={{ margin: 0, color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-sm)" }}>{left > 0 ? `Check ${left} ${left === 1 ? "item" : "items"} to continue` : ""}</p>
            <span style={{ display: "flex", gap: "var(--space-inline-sm)" }}>
              <Button variant="Secondary" size="MD" label="Cancel" onClick={() => setAskDiscard(true)} />
              <Button variant="Primary" size="MD" label="Looks right" disabled={left > 0} onClick={commit} />
            </span>
          </footer>
        </>
      ) : null}
      {sheet?.kind === "edit" && editing ? (
        <SnapEditPanel row={editing} onClose={() => setSheet(null)} onSave={(next) => { setRows((current) => current.map((row) => (row.id === next.id ? next : row))); setSheet(null); }} onRemove={() => { setRows((current) => current.filter((row) => row.id !== editing.id)); setSheet(null); }} />
      ) : null}
      {sheet?.kind === "add" ? <SnapAddPanel onClose={() => setSheet(null)} onAdd={(row) => { setRows((current) => [...current, row]); setSheet(null); }} /> : null}
      {!isWideLayout(mode) && sheet ? <button type="button" className="panel-scrim" aria-label="Close panel" onClick={() => setSheet(null)} /> : null}
      {askDiscard ? (
        <div className="snap-modal" role="presentation">
          <Dialog size="SM" title="Discard this photo?" body="Nothing will be added to your fridge." confirmLabel="Discard" cancelLabel="Keep editing" onConfirm={discard} onCancel={() => setAskDiscard(false)} />
        </div>
      ) : null}
      {again ? <SnapModal initial={again} onClose={() => setAgain(null)} /> : null}
    </div>
  );
}

function ProcessingView({ rows, photo, onDone }: { rows: CaptureRow[]; photo: string; onDone: () => void }) {
  const total = rows.filter((row) => row.box).length;
  const [step, setStep] = useState(0);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;
  useEffect(() => {
    const timer = window.setInterval(() => {
      setStep((current) => (current >= total ? current : current + 1));
    }, 200);
    const done = window.setTimeout(() => doneRef.current(), SNAP.readMs);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(done);
    };
  }, [total]);
  const status = step < Math.ceil(total / 2) ? "Finding your items…" : "Reading dates…";
  return (
    <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "var(--space-stack-md)", padding: "var(--space-inset-lg)" }}>
      <div style={{ width: "min(100%, var(--size-dialog-lg))" }}>
        <CaptureFrame rows={rows} src={photo} dim boxes={step} />
      </div>
      <Loader scope="Inline" label={status} />
    </div>
  );
}

function Edge({ title, primary, onPrimary, secondary, onSecondary }: { title: string; primary: string; onPrimary: () => void; secondary: string; onSecondary: () => void }) {
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "var(--space-stack-lg)", padding: "var(--space-inset-lg)", textAlign: "center" }}>
      <h2 style={{ margin: 0, fontSize: "var(--font-size-heading-sm)", fontWeight: "var(--font-weight-semibold)" }}>{title}</h2>
      <span style={{ display: "flex", gap: "var(--space-inline-sm)" }}>
        <Button variant="Primary" size="MD" label={primary} onClick={onPrimary} />
        <Button variant="Secondary" size="MD" label={secondary} onClick={onSecondary} />
      </span>
    </div>
  );
}
