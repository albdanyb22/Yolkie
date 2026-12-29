"use client";

import { useEffect, useRef, useState } from "react";
import { BottomSheet } from "../ui/bottom-sheet";
import { Button } from "../ui/button";
import { IconButton } from "../ui/icon-button";
import { CloseIcon, FlashIcon } from "../../lib/icons";
import type { CaptureRow } from "../../lib/fridge/capture";
import { CaptureFrame } from "./capture-frame";
import { SheetOverlay } from "./sheet-overlay";

const shell = {
  minHeight: "100dvh",
  display: "flex",
  flexDirection: "column",
  background: "var(--color-background-canvas)",
  fontFamily: "var(--font-jakarta), sans-serif",
  color: "var(--color-text-primary)",
} as const;

export function PermissionScreen({ denied, onAllow, onSkip }: { denied?: boolean; onAllow: () => void; onSkip: () => void }) {
  return (
    <div style={{ ...shell, alignItems: "center", justifyContent: "center", gap: "var(--space-stack-lg)", padding: "var(--space-inset-lg)", textAlign: "center" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img alt="" src="/brand/yolky-joy.png" width={1254} height={1254} style={{ width: "var(--spacing-80)", height: "auto" }} />
      <div>
        <h1 style={{ margin: 0, fontSize: "var(--font-size-heading-lg)", fontWeight: "var(--font-weight-semibold)" }}>Snap your fridge</h1>
        <p style={{ margin: "var(--space-stack-sm) 0 0", color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-sm)" }}>
          {denied ? "Camera access is off. Turn it on in Settings to snap your fridge." : "One photo after you shop. We find each item and remind you before it goes off."}
        </p>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)", width: "100%" }}>
        <Button variant="Primary" size="LG" label={denied ? "Open settings" : "Allow camera"} style={{ width: "100%" }} onClick={onAllow} />
        <Button variant="Secondary" size="LG" label={denied ? "Add items manually" : "Not now"} style={{ width: "100%" }} onClick={onSkip} />
      </div>
    </div>
  );
}

export function AddPhotoSheet({ onClose, onGallery, onCamera }: { onClose: () => void; onGallery: () => void; onCamera: () => void }) {
  return (
    <SheetOverlay onClose={onClose}>
      {(close) => (
        <BottomSheet
          title="Add a photo"
          onClose={close}
          footer={
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)", padding: "var(--space-inset-md)" }}>
              <Button variant="Secondary" size="LG" label="Add from gallery" style={{ width: "100%" }} onClick={onGallery} />
              <Button variant="Primary" size="LG" label="Take photo" style={{ width: "100%" }} onClick={onCamera} />
            </div>
          }
        >
          <span />
        </BottomSheet>
      )}
    </SheetOverlay>
  );
}

const ROLL = [
  "/fridge/snap.jpg",
  "/fridge/chicken.jpg",
  "/fridge/yogurt.jpg",
  "/fridge/eggs.jpg",
  "/fridge/spinach.jpg",
  "/fridge/avocado.jpg",
  "/fridge/queso.jpg",
  "/fridge/bread.jpg",
  "/fridge/milk.jpg",
  "/fridge/skillet.jpg",
  "/fridge/toast.jpg",
  "/fridge/chicken-hero.jpg",
];

export function GalleryScreen({ onClose, onPick }: { onClose: () => void; onPick: (src: string) => void }) {
  return (
    <div style={shell}>
      <header
        style={{
          display: "grid",
          gridTemplateColumns: "1fr auto 1fr",
          alignItems: "center",
          padding: "var(--space-inset-md)",
          borderBottom: "var(--border-hairline) solid var(--color-border-subtle)",
        }}
      >
        <span style={{ justifySelf: "start" }}>
          <Button variant="Link" size="SM" label="Cancel" onClick={onClose} />
        </span>
        <h1 style={{ margin: 0, fontSize: "var(--font-size-heading-base)", fontWeight: "var(--font-weight-semibold)" }}>Recents</h1>
        <span />
      </header>
      <div style={{ flex: 1, overflow: "auto", display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "var(--spacing-2)", alignContent: "start" }}>
        {ROLL.map((src, index) => (
          <button
            key={`${src}-${index}`}
            type="button"
            aria-label={`Photo ${index + 1}`}
            onClick={() => onPick(src)}
            style={{ padding: 0, border: "none", aspectRatio: "1", overflow: "hidden", background: "var(--color-background-muted)", cursor: "pointer" }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt="" src={src} style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }} />
          </button>
        ))}
      </div>
    </div>
  );
}

export function CameraScreen({ rows, onClose, onShoot, guide }: { rows: CaptureRow[]; onClose: () => void; onShoot: () => void; guide?: string }) {
  const [flash, setFlash] = useState(false);
  return (
    <div style={{ ...shell, background: "var(--color-background-inverse)" }}>
      <div style={{ position: "relative", flex: 1 }}>
        <div style={{ position: "absolute", inset: 0 }}>
          <CaptureFrame rows={rows} fill />
        </div>
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, display: "flex", justifyContent: "space-between", padding: "var(--space-inset-md)" }}>
          <IconButton variant="Ghost" size="MD" aria-label="Close camera" icon={<CloseIcon />} onClick={onClose} />
          <IconButton variant="Ghost" size="MD" aria-label={flash ? "Flash on" : "Flash off"} aria-pressed={flash} icon={<FlashIcon />} onClick={() => setFlash((on) => !on)} />
        </div>
      </div>
      {guide ? <p style={{ margin: 0, padding: "0 var(--space-inset-lg)", textAlign: "center", color: "var(--color-text-inverse)", fontSize: "var(--font-size-body-sm)" }}>{guide}</p> : null}
      <div style={{ display: "flex", justifyContent: "center", padding: "var(--space-inset-lg)" }}>
        <button
          type="button"
          aria-label="Take photo"
          onClick={onShoot}
          style={{
            width: "var(--spacing-80)",
            height: "var(--spacing-80)",
            borderRadius: "var(--radius-pill)",
            border: "var(--border-emphasis) solid var(--color-text-inverse)",
            background: "var(--color-yolky-primary)",
            cursor: "pointer",
          }}
        />
      </div>
    </div>
  );
}

export function QualityScreen({ rows, photo, onRetake, onUse }: { rows: CaptureRow[]; photo?: string; onRetake: () => void; onUse: () => void }) {
  return (
    <div style={shell}>
      <CaptureFrame rows={rows} src={photo} dim />
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-md)", padding: "var(--space-inset-lg)" }}>
        <p style={{ margin: 0, fontSize: "var(--font-size-body-sm)" }}>Too dark to read labels.</p>
        <Button variant="Primary" size="LG" label="Retake" style={{ width: "100%" }} onClick={onRetake} />
        <Button variant="Secondary" size="LG" label="Use anyway" style={{ width: "100%" }} onClick={onUse} />
      </div>
    </div>
  );
}

export function ProcessingScreen({ rows, photo, onCancel, onDone }: { rows: CaptureRow[]; photo?: string; onCancel: () => void; onDone: () => void }) {
  const total = rows.filter((row) => row.box).length;
  const [step, setStep] = useState(0);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) video.current?.pause();
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setStep((current) => {
        if (current >= total) {
          window.clearInterval(timer);
          return current;
        }
        return current + 1;
      });
    }, 200);
    const done = window.setTimeout(onDone, 3000);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(done);
    };
  }, [onDone, total]);

  const status = step < Math.ceil(total / 2) ? "Finding your items…" : "Identifying items…";
  return (
    <div style={{ ...shell, height: "100dvh", overflow: "hidden" }}>
      <CaptureFrame rows={rows} src={photo} dim boxes={step} />
      <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: "var(--space-stack-md)", padding: "var(--space-inset-lg) var(--space-inset-lg) var(--space-inset-xs)" }}>
        <div style={{ flex: "1 1 0", height: 0, minHeight: 0, width: "100%" }}>
          <video
            ref={video}
            src="/brand/gemini_generated_video_c203b461.mp4"
            autoPlay
            loop
            muted
            playsInline
            aria-hidden="true"
            style={{ display: "block", width: "100%", height: "100%", objectFit: "cover", objectPosition: "center" }}
          />
        </div>
        <p role="status" style={{ margin: 0, fontSize: "var(--font-size-body-sm)" }}>{status}</p>
        <Button variant="Link" size="LG" label="Cancel" onClick={onCancel} />
      </div>
    </div>
  );
}

export function ResultMessage({ title, primary, secondary, onPrimary, onSecondary }: { title: string; primary: string; secondary: string; onPrimary: () => void; onSecondary: () => void }) {
  return (
    <div style={{ ...shell, alignItems: "center", justifyContent: "center", gap: "var(--space-stack-lg)", padding: "var(--space-inset-lg)", textAlign: "center" }}>
      <h1 style={{ margin: 0, fontSize: "var(--font-size-heading-sm)", fontWeight: "var(--font-weight-semibold)" }}>{title}</h1>
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)", width: "100%" }}>
        <Button variant="Primary" size="LG" label={primary} style={{ width: "100%" }} onClick={onPrimary} />
        <Button variant="Secondary" size="LG" label={secondary} style={{ width: "100%" }} onClick={onSecondary} />
      </div>
    </div>
  );
}
