"use client";

import { useEffect, useState, type ReactNode } from "react";
import { CheckIcon } from "../../lib/icons";
import { patchSession, readSession, type SnapSession } from "../../lib/fridge/snap-session";
import { Button } from "../ui/button";
import { Dialog } from "../ui/dialog";
import { CameraScreen, QualityScreen } from "./capture-camera";
import { seedRows } from "../../lib/fridge/capture";

type Screen = "camera" | "quality" | "sent" | "cancelled" | "missing";

export function SnapRemote({ session }: { session: string }) {
  const [live, setLive] = useState<SnapSession | null>(null);
  const [screen, setScreen] = useState<Screen>("camera");
  const [askStop, setAskStop] = useState(false);
  const rows = seedRows();

  useEffect(() => {
    const found = readSession();
    if (!found || found.id !== session) {
      setScreen("missing");
      return;
    }
    setLive(found);
    const onChange = () => setLive(readSession());
    window.addEventListener("storage", onChange);
    window.addEventListener("yolky-snap", onChange);
    return () => {
      window.removeEventListener("storage", onChange);
      window.removeEventListener("yolky-snap", onChange);
    };
  }, [session]);

  useEffect(() => {
    if (screen !== "sent" && screen !== "cancelled") return;
    const url = window.location.href;
    window.history.replaceState({ snap: "end" }, "", url);
    function stay() {
      window.history.pushState({ snap: "end" }, "", url);
    }
    window.addEventListener("popstate", stay);
    return () => window.removeEventListener("popstate", stay);
  }, [screen]);

  function shoot() {
    if (live?.quality && screen === "camera") {
      setScreen("quality");
      return;
    }
    if (live && live.phase !== "review") patchSession("received");
    setScreen("sent");
  }

  function stop() {
    patchSession("cancelled");
    setAskStop(false);
    setScreen("cancelled");
  }

  const locked = live?.phase === "review";

  if (screen === "missing") {
    return <End title="This code expired." body="Go back to your computer and show a new code." mark={false} />;
  }
  if (screen === "cancelled") return <End title="Cancelled" body="You can close this tab." mark={false} />;
  if (screen === "sent") {
    return (
      <End title="Photo sent to your computer" body="Check the list there. You can close this tab.">
        <Button variant="Link" size="LG" label="Take another photo" disabled={locked} onClick={() => setScreen("camera")} />
      </End>
    );
  }
  if (screen === "quality") {
    return <QualityScreen rows={rows} photo="/fridge/snap.jpg" onRetake={() => setScreen("camera")} onUse={shoot} />;
  }

  return (
    <>
      <CameraScreen rows={rows} guide="Open the door and fit every shelf in the frame." onClose={() => setAskStop(true)} onShoot={shoot} />
      {askStop ? (
        <div className="snap-modal" role="presentation">
          <Dialog size="SM" title="Stop and go back to your computer?" body="The photo will not be sent." confirmLabel="Stop" cancelLabel="Keep taking the photo" confirmVariant="Primary" cancelVariant="Secondary" onConfirm={stop} onCancel={() => setAskStop(false)} />
        </div>
      ) : null}
    </>
  );
}

function End({ title, body, children, mark = true }: { title: string; body: string; children?: ReactNode; mark?: boolean }) {
  return (
    <div style={{ minHeight: "100dvh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "var(--space-stack-md)", padding: "var(--space-inset-lg)", textAlign: "center", background: "var(--color-background-canvas)", color: "var(--color-text-primary)", fontFamily: "var(--font-jakarta), sans-serif" }}>
      {mark ? (
        <span aria-hidden="true" style={{ display: "grid", placeItems: "center", width: "var(--size-control-xl)", height: "var(--size-control-xl)", borderRadius: "var(--radius-pill)", background: "var(--color-yolky-primary)", color: "var(--color-yolky-primary-label)" }}>
          <CheckIcon size="var(--size-icon-md)" />
        </span>
      ) : null}
      <h1 style={{ margin: 0, fontSize: "var(--font-size-heading-sm)", fontWeight: "var(--font-weight-semibold)" }}>{title}</h1>
      <p style={{ margin: 0, color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-sm)" }}>{body}</p>
      {children}
    </div>
  );
}
