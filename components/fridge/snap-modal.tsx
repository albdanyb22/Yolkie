"use client";

import { useEffect, useRef, useState, type DragEvent } from "react";
import { go } from "../../lib/fridge/navigate";
import { CheckIcon, ImageIcon, PhoneIcon } from "../../lib/icons";
import { SNAP, addSnapPhoto, armSnap, armedSnap, clearSession, emptyFlags, flagsFrom, rememberPhoto, type SnapFlags } from "../../lib/fridge/snap-session";
import { Button } from "../ui/button";
import { Dialog } from "../ui/dialog";
import { PhoneDialog } from "./snap-phone";

type Path = "upload" | "phone";
type Step = "choose" | "upload" | "phone";

export function SnapModal({ onClose, initial = "choose" }: { onClose: () => void; initial?: Step }) {
  const root = useRef<HTMLDivElement>(null);
  const [flags, setFlags] = useState<SnapFlags>(emptyFlags);
  const [step, setStep] = useState<Step>(initial);
  const [path, setPath] = useState<Path | null>(initial === "choose" ? null : initial);

  useEffect(() => {
    const armed = armedSnap();
    setFlags(armed?.flags ?? flagsFrom(new URLSearchParams(window.location.search)));
  }, []);

  useEffect(() => {
    document.getElementById("ds-dialog-title")?.focus();
  }, [step]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        clearSession();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !root.current) return;
      const items = [...root.current.querySelectorAll<HTMLElement>("button, a, input")].filter((item) => !item.hasAttribute("disabled"));
      const first = items[0];
      const last = items[items.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  function close() {
    clearSession();
    onClose();
  }

  function openReview(source: "phone" | "upload", file?: File) {
    if (armedSnap()) addSnapPhoto(file);
    else armSnap({ photo: rememberPhoto(file), source, flags });
    go("/capture/review?phase=processing");
    onClose();
  }

  return (
    <div ref={root} className="snap-modal" role="presentation">
      {step === "choose" ? <ChooseStep path={path} onPath={setPath} onClose={close} onContinue={() => path && setStep(path)} /> : null}
      {step === "upload" ? <UploadStep flags={flags} onClose={close} onPhone={() => setStep("phone")} onFind={(file) => openReview("upload", file)} /> : null}
      {step === "phone" ? <PhoneDialog flags={flags} onClose={close} onUpload={() => setStep("upload")} onReceived={() => openReview("phone")} /> : null}
    </div>
  );
}

function ChooseStep({ path, onPath, onClose, onContinue }: { path: Path | null; onPath: (path: Path) => void; onClose: () => void; onContinue: () => void }) {
  return (
    <Dialog
      size="MD"
      title="Snap your fridge"
      cancelLabel="Cancel"
      confirmLabel="Continue"
      cancelVariant="Secondary"
      confirmVariant="Primary"
      actionSize="MD"
      confirmDisabled={!path}
      onCancel={onClose}
      onConfirm={onContinue}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-md)" }}>
        <p style={{ margin: 0 }}>One photo of your open fridge. We find each item and you check the list.</p>
        <div role="radiogroup" aria-label="How should we get the photo?" style={{ display: "flex", gap: "var(--space-inline-md)" }}>
          <PathCard selected={path === "upload"} title="Upload a photo" body="From your computer. JPG or PNG." icon={<ImageIcon size="var(--size-icon-md)" />} onClick={() => onPath("upload")} />
          <PathCard selected={path === "phone"} title="Use your phone" body="Scan a code and take the photo." icon={<PhoneIcon size="var(--size-icon-md)" />} onClick={() => onPath("phone")} />
        </div>
        <p style={{ margin: 0, color: "var(--color-text-tertiary)", fontSize: "var(--font-size-body-xs)" }}>We delete the photo after reading it.</p>
      </div>
    </Dialog>
  );
}

function PathCard({ selected, title, body, icon, onClick }: { selected: boolean; title: string; body: string; icon: React.ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onClick}
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        gap: "var(--space-stack-sm)",
        textAlign: "left",
        padding: "var(--space-inset-md)",
        borderRadius: "var(--radius-card)",
        borderStyle: "solid",
        borderWidth: selected ? "var(--border-width-2)" : "var(--border-hairline)",
        borderColor: selected ? "var(--color-action-primary)" : "var(--color-border-default)",
        background: "var(--color-background-surface)",
        color: "var(--color-text-primary)",
        fontFamily: "inherit",
        cursor: "pointer",
      }}
    >
      <span style={{ display: "flex", width: "100%", alignItems: "center", justifyContent: "space-between" }}>
        {icon}
        {selected ? <CheckIcon size="var(--size-icon-md)" /> : null}
      </span>
      <span style={{ fontWeight: "var(--font-weight-semibold)" }}>{title}</span>
      <span style={{ color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-sm)" }}>{body}</span>
    </button>
  );
}

function UploadStep({ flags, onClose, onPhone, onFind }: { flags: SnapFlags; onClose: () => void; onPhone: () => void; onFind: (file?: File) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [over, setOver] = useState(false);
  const [force, setForce] = useState(false);
  const dark = flags.quality && !force && Boolean(file);

  function take(next: File | null) {
    if (!next) return;
    const allowed = /image\/(jpeg|png|heic|heif)/.test(next.type) || /\.(jpe?g|png|heic|heif)$/i.test(next.name);
    if (!allowed) {
      setError("That file isn't a photo. Use JPG or PNG.");
      setFile(null);
      return;
    }
    if (next.size > SNAP.maxBytes) {
      setError("That photo is over 10 MB.");
      setFile(null);
      return;
    }
    setError("");
    setForce(false);
    setFile(next);
    setPreview(URL.createObjectURL(next));
  }

  function drop(event: DragEvent) {
    event.preventDefault();
    setOver(false);
    take(event.dataTransfer.files[0] ?? null);
  }

  return (
    <Dialog
      size="LG"
      title="Snap your fridge"
      cancelLabel="Cancel"
      confirmLabel={dark ? "Choose another photo" : "Find my items"}
      cancelVariant="Secondary"
      confirmVariant="Primary"
      actionSize="MD"
      confirmDisabled={!file && !dark}
      onCancel={onClose}
      onConfirm={() => (dark ? input.current?.click() : onFind(file ?? undefined))}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-md)", color: "var(--color-text-primary)" }}>
        <input ref={input} type="file" accept="image/jpeg,image/png,image/heic,image/heif" hidden onChange={(event) => take(event.target.files?.[0] ?? null)} />
        {file && preview ? (
          <div className="snap-drop">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt="" src={preview} style={{ width: "var(--size-control-xl)", height: "var(--size-control-xl)", objectFit: "cover", borderRadius: "var(--radius-control)" }} />
            <span>{file.name}</span>
            <Button variant="Link" size="SM" label="Replace" onClick={() => input.current?.click()} />
          </div>
        ) : (
          <button type="button" className="snap-drop" data-over={over ? "true" : "false"} onClick={() => input.current?.click()} onDragOver={(event) => { event.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={drop}>
            <span style={{ fontWeight: "var(--font-weight-semibold)" }}>{over ? "Drop to upload" : "Drag a photo here"}</span>
            <span style={{ color: "var(--color-text-brand)" }}>or choose a file</span>
            <span style={{ color: "var(--color-text-tertiary)", fontSize: "var(--font-size-body-xs)" }}>JPG, PNG, HEIC, up to 10 MB.</span>
          </button>
        )}
        {error ? <p style={{ margin: 0, color: "var(--color-status-error-text)", fontSize: "var(--font-size-body-xs)" }}>{error}</p> : null}
        {dark ? (
          <>
            <p style={{ margin: 0 }}>This photo looks too dark to read labels.</p>
            <Button variant="Secondary" size="MD" label="Use it anyway" onClick={() => setForce(true)} />
          </>
        ) : null}
        <Button variant="Link" size="SM" label="Use your phone instead" onClick={onPhone} />
      </div>
    </Dialog>
  );
}
