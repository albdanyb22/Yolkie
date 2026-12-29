"use client";

import { useEffect, useRef, useState } from "react";
import { CheckIcon } from "../../lib/icons";
import { SNAP, patchSession, readSession, startSession, subscribeSession, type SnapFlags, type SnapPhase, type SnapSession } from "../../lib/fridge/snap-session";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Dialog } from "../ui/dialog";
import { Loader } from "../ui/loader";

const STEPS = ["Open the camera on your phone.", "Point it at this code and tap the link.", "Open your fridge and take one photo."];

export function PhoneDialog({
  flags,
  onUpload,
  onClose,
  onReceived,
}: {
  flags: SnapFlags;
  onUpload: () => void;
  onClose: () => void;
  onReceived: () => void;
}) {
  const [round, setRound] = useState(0);
  const [session, setSession] = useState<SnapSession | null>(null);
  const [phase, setPhase] = useState<SnapPhase>("waiting");
  const receivedRef = useRef(onReceived);
  receivedRef.current = onReceived;

  useEffect(() => {
    const next = startSession(flags);
    setSession(next);
    setPhase("waiting");
    let finished = false;
    const timers: number[] = [];
    function finish() {
      if (finished) return;
      finished = true;
      patchSession("processing");
      receivedRef.current();
    }
    function armReceived(delay: number) {
      timers.push(window.setTimeout(() => setPhase("received"), delay));
      timers.push(window.setTimeout(finish, delay + SNAP.receivedMs));
    }
    timers.push(window.setTimeout(() => setPhase("connected"), SNAP.qrMs));
    armReceived(SNAP.qrMs + SNAP.connectedMs);
    timers.push(
      window.setTimeout(() => {
        finished = true;
        setPhase("expired");
        patchSession("expired");
      }, SNAP.expireMs),
    );
    const stop = subscribeSession(() => {
      const live = readSession();
      if (!live || live.id !== next.id) return;
      if (live.phase === "cancelled") {
        finished = true;
        timers.forEach((timer) => window.clearTimeout(timer));
        setPhase("cancelled");
      }
      if (live.phase === "received") {
        timers.forEach((timer) => window.clearTimeout(timer));
        setPhase("received");
        timers.push(window.setTimeout(finish, SNAP.receivedMs));
      }
    });
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      stop();
    };
  }, [flags, round]);

  useEffect(() => {
    if (phase === "waiting" || phase === "connected" || phase === "received") patchSession(phase);
  }, [phase]);

  function end() {
    patchSession("cancelled");
    onClose();
  }

  if (phase === "received" && session) {
    return <ReceivedDialog source="phone" onClose={end} />;
  }

  const expired = phase === "expired";
  const cancelled = phase === "cancelled";
  const title = expired ? "This code expired." : cancelled ? "Cancelled on your phone." : "Scan with your phone";

  return (
    <Dialog
      size="LG"
      title={title}
      onCancel={end}
      confirmLabel="Show a new code"
      cancelLabel="Close"
      confirmVariant="Primary"
      cancelVariant="Secondary"
      showFooter={expired || cancelled}
      onConfirm={() => setRound((value) => value + 1)}
      footer={
        expired || cancelled ? undefined : (
          <footer style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "var(--space-inline-md)", padding: "var(--space-inset-md) var(--space-inset-lg) var(--space-inset-lg)" }}>
            <p style={{ margin: 0 }}>The code expires in 5 minutes.</p>
            <Button variant="Link" size="MD" label="Upload a photo instead" onClick={onUpload} />
          </footer>
        )
      }
    >
      {session && !expired && !cancelled ? <PhoneBody session={session} phase={phase} demo={flags.demo} onSimulate={() => setPhase("connected")} /> : <p style={{ margin: 0 }}>{expired ? "Show a new code to try again." : cancelled ? "Start again when the phone is ready." : "Waiting for your photo…"}</p>}
    </Dialog>
  );
}

function PhoneBody({ session, phase, demo, onSimulate }: { session: SnapSession; phase: SnapPhase; demo: boolean; onSimulate: () => void }) {
  const [href, setHref] = useState("");
  useEffect(() => {
    setHref(`${window.location.origin}/capture/remote?session=${session.id}`);
  }, [session.id]);
  const status = phase === "connected" ? "Phone connected" : "Waiting for your photo…";
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-md)", color: "var(--color-text-primary)" }}>
      <p style={{ margin: 0 }}>{phase === "connected" ? "Take the photo on your phone." : "Point your phone's camera at the code. Your photo will appear here."}</p>
      <div className="snap-scan">
        {phase === "connected" ? <ConnectedMark /> : <QrMark label={`Code ${session.code}. Or go to yolky.app/c/${session.code} on your phone.`} />}
        <ol style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-md)", margin: 0, padding: 0, listStyle: "none" }}>
          {STEPS.map((step, index) => (
            <li key={step} style={{ display: "flex", alignItems: "center", gap: "var(--space-inline-sm)" }}>
              <Badge tone="Neutral" emphasis="Subtle" label={String(index + 1)} />
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </div>
      {href ? (
        <a href={href} style={{ color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-sm)" }}>{`Or go to yolky.app/c/${session.code} on your phone`}</a>
      ) : null}
      <Loader scope="Inline" label={phase === "connected" ? `${status}. Take the photo on your phone.` : status} />
      <div className="snap-track" aria-hidden="true"><span /></div>
      {demo ? <Button variant="Link" size="SM" label="Simulate scan" onClick={onSimulate} /> : null}
    </div>
  );
}

export function ReceivedDialog({ source, onClose }: { source: "phone" | "upload"; onClose: () => void }) {
  return (
    <Dialog size="LG" title="Photo received" body="" showFooter={false} onCancel={onClose}>
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-md)", color: "var(--color-text-primary)" }}>
        <p style={{ margin: 0, color: "var(--color-text-secondary)" }}>Reading your fridge. This takes a few seconds.</p>
        <div className="snap-scan">
          <span style={{ display: "grid", placeItems: "center", width: "var(--size-qr)", aspectRatio: "1", borderRadius: "var(--radius-card)", background: "var(--color-background-accent-subtle)" }}>
            <ConnectedMark />
          </span>
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)" }}>
            <p style={{ margin: 0, color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-sm)" }}>{source === "phone" ? "From your phone · just now" : "From your computer · just now"}</p>
            <Stage label="Photo received" state="done" />
            <Stage label="Finding your items…" state="current" />
            <Stage label="Reading dates" state="pending" />
          </div>
        </div>
        <Loader scope="Inline" label="Finding your items…" />
        <div className="snap-track" aria-hidden="true"><span style={{ width: "46%" }} /></div>
      </div>
    </Dialog>
  );
}

function Stage({ label, state }: { label: string; state: "done" | "current" | "pending" }) {
  const color = state === "pending" ? "var(--color-text-tertiary)" : "var(--color-text-primary)";
  const dot = state === "pending" ? "var(--color-text-tertiary)" : state === "current" ? "var(--color-accent-default)" : "var(--color-yolky-primary)";
  return (
    <span style={{ display: "flex", alignItems: "center", gap: "var(--space-inline-sm)", color, fontWeight: state === "done" ? "var(--font-weight-semibold)" : "var(--font-weight-regular)" }}>
      <span aria-hidden="true" style={{ width: "var(--size-caret)", height: "var(--size-caret)", borderRadius: "var(--radius-pill)", background: dot }} />
      {label}
    </span>
  );
}

function ConnectedMark() {
  return (
    <span aria-hidden="true" style={{ display: "grid", placeItems: "center", width: "var(--size-control-xl)", height: "var(--size-control-xl)", borderRadius: "var(--radius-pill)", background: "var(--color-yolky-primary)", color: "var(--color-yolky-primary-label)" }}>
      <CheckIcon size="var(--size-icon-md)" />
    </span>
  );
}

function QrMark({ label }: { label: string }) {
  const size = 25;
  const cells = simulatedModules(size);
  return (
    <div className="snap-qr" role="img" aria-label={label}>
      <svg viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        {cells.map((on, index) => (on ? <rect key={index} x={index % size} y={Math.floor(index / size)} width="1" height="1" /> : null))}
      </svg>
    </div>
  );
}

function simulatedModules(size: number): boolean[] {
  const cells = Array.from({ length: size * size }, () => false);
  function set(x: number, y: number) {
    cells[y * size + x] = true;
  }
  function finder(ox: number, oy: number) {
    for (let y = 0; y < 7; y += 1) {
      for (let x = 0; x < 7; x += 1) {
        const edge = x === 0 || y === 0 || x === 6 || y === 6;
        const core = x >= 2 && x <= 4 && y >= 2 && y <= 4;
        if (edge || core) set(ox + x, oy + y);
      }
    }
  }
  finder(0, 0);
  finder(size - 7, 0);
  finder(0, size - 7);
  let seed = 11;
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const finderCell = (x < 8 && y < 8) || (x > size - 9 && y < 8) || (x < 8 && y > size - 9);
      if (finderCell) continue;
      seed = (seed * 17 + x * 3 + y) % 97;
      if (seed % 3 !== 0) set(x, y);
    }
  }
  return cells;
}
