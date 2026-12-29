"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { go, goBack, goReplace } from "../../lib/fridge/navigate";
import { addressSummary } from "../../lib/fridge/account";
import { expiryOf, formatDay, freshness, freshnessLabel, isShareable, type FridgeItem } from "../../lib/fridge/logic";
import { radiusLabel } from "../../lib/fridge/nearby";
import { useLayoutMode } from "../../lib/fridge/layout";
import { useFridge } from "../../lib/fridge/store";
import { FridgeScreen } from "./fridge-screen";
import { CloseIcon, PlusIcon } from "../../lib/icons";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Chip } from "../ui/chip";
import { Dialog } from "../ui/dialog";
import { IconButton } from "../ui/icon-button";
import { ListItem } from "../ui/list-item";
import { Media } from "../ui/media";
import { Switch } from "../ui/switch";
import { TextArea } from "../ui/text-area";
import { Toast } from "../ui/toast";
import { NOT_DESIGNED } from "./account-bits";
import { EditSheet } from "./edit-sheet";
import { ScreenFrame } from "./screen-frame";

const WINDOWS = ["Today, 7:00 to 9:00 pm", "Wed, 8:00 to 9:00 am", "Thu, 6:00 to 8:00 pm", "Sat, 10:00 to 12:00 pm"] as const;
const STARTER = WINDOWS.slice(0, 2);
const NOTE_MAX = 80;
const TIME_MAX = 3;

export function ShareScreen({ itemId }: { itemId: string }) {
  const store = useFridge();
  const item = store.items.find((entry) => entry.id === itemId);
  const originWindows = item?.offerWindows?.length ? item.offerWindows : [...STARTER];
  const [photo, setPhoto] = useState(item?.image ?? "");
  const [selected, setSelected] = useState<string[]>(originWindows);
  const [note, setNote] = useState(item?.offerNote ?? "");
  const [auto, setAuto] = useState(Boolean(item?.autoAccept));
  const [error, setError] = useState(false);
  const [editing, setEditing] = useState(false);
  const [discard, setDiscard] = useState(false);
  const timesRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const blocked = Boolean(item && !isShareable(item));
  const desk = useLayoutMode() !== "mobile";
  useEffect(() => {
    if (item && !isShareable(item)) goReplace(`/fridge/item/${item.id}`);
  }, [item]);
  if (!item) return <ShareMissing />;
  if (blocked) return null;

  const dirty = photo !== (item.image ?? "") || note !== (item.offerNote ?? "") || auto !== Boolean(item.autoAccept) || selected.join("|") !== originWindows.join("|");
  const full = selected.length >= TIME_MAX;

  function toggle(window: string) {
    setSelected((current) => {
      if (current.includes(window)) return current.filter((item) => item !== window);
      if (current.length >= TIME_MAX) return current;
      return [...current, window];
    });
    setError(false);
  }

  function requestClose() {
    if (dirty) setDiscard(true);
    else goBack();
  }

  function post() {
    if (!item || !isShareable(item) || selected.length === 0) {
      setError(true);
      timesRef.current?.focus();
      return;
    }
    store.publishPost(item.id, { postId: item.id, image: photo || item.image, offerWindows: selected, autoAccept: auto, offerNote: note });
    goReplace(`/my-post/${item.id}?state=no-requests-yet&just-posted=1`);
  }

  const share = (
    <>
      <ScreenFrame
        header={<ShareBar title="Share with neighbors" onClose={requestClose} />}
        footer={
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)", padding: "var(--space-inset-md)", borderTop: "var(--border-hairline) solid var(--color-border-subtle)", background: "var(--color-background-surface)" }}>
            <p style={{ margin: 0, color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-xs)" }}>Only sealed or whole items, within their date.</p>
            <Button variant="Primary" size="LG" label="Post" style={{ width: "100%" }} onClick={post} />
          </div>
        }
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-lg)", padding: "var(--space-inset-md)" }}>
          <SharePhoto name={item.name} src={photo || item.image} onChange={() => fileRef.current?.click()} />
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={(event) => { const file = event.target.files?.[0]; if (file) setPhoto(URL.createObjectURL(file)); }} />
          <ItemSummary item={item} onEdit={() => setEditing(true)} />
          <TimesGroup node={timesRef} selected={selected} full={full} error={error} onToggle={toggle} onAdd={() => store.setNotice(NOT_DESIGNED, "Info")} />
          <AddressRow line={addressSummary(store.address)} />
          <WhoGetsIt on={auto} radius={radiusLabel(store.settings.radius)} onChange={setAuto} />
          <TextArea label="Note (optional)" showHelper={false} value={note} placeholder="For example: leave it with the doorman" maxLength={NOTE_MAX} counter={`${note.length} / ${NOTE_MAX}`} state={note ? "Filled" : "Default"} onChange={setNote} />
        </div>
      </ScreenFrame>
      {editing ? <EditSheet item={item} onClose={() => setEditing(false)} onSave={(next) => { store.save(item.id, next); setEditing(false); }} onRemove={() => { store.remove(item.id); go("/fridge"); }} /> : null}
      {discard ? <DiscardDialog onKeep={() => setDiscard(false)} onDiscard={() => goBack()} /> : null}
      {store.notice ? <ShareToast title={store.notice} tone={store.noticeTone} onClose={() => store.setNotice(null)} /> : null}
    </>
  );
  if (!desk) return share;
  return (
    <>
      <FridgeScreen />
      <div className="share-modal">{share}</div>
    </>
  );
}

function ShareBar({ title, onClose }: { title: string; onClose: () => void }) {
  return (
    <header style={{ display: "flex", alignItems: "center", gap: "var(--space-inline-sm)", padding: "var(--space-stack-sm) var(--space-inset-md)" }}>
      <IconButton variant="Ghost" size="MD" aria-label="Close" icon={<CloseIcon />} onClick={onClose} />
      <h1 style={{ margin: 0, fontSize: "var(--font-size-heading-sm)", fontWeight: "var(--font-weight-semibold)" }}>{title}</h1>
    </header>
  );
}

function SharePhoto({ name, src, onChange }: { name: string; src?: string; onChange: () => void }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)" }}>
      <div style={{ position: "relative", width: "100%", aspectRatio: "var(--ratio-media)" }}>
        <span style={{ position: "absolute", inset: 0, ["--size-media-w" as string]: "100%", ["--size-media-h" as string]: "100%" }}>
          <Media alt={name} src={src} radius="var(--radius-card)" />
        </span>
        <span style={{ position: "absolute", right: "var(--space-inset-sm)", bottom: "var(--space-inset-sm)" }}>
          <Button variant="Secondary" size="SM" label="Change photo" aria-label={`Change photo of ${name}`} onClick={onChange} />
        </span>
      </div>
      <p style={{ margin: 0, color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-sm)" }}>A clear photo gets picked faster.</p>
    </div>
  );
}

function ItemSummary({ item, onEdit }: { item: FridgeItem; onEdit: () => void }) {
  const label = freshnessLabel(freshness(item));
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "var(--space-stack-sm)" }}>
      <h2 style={{ margin: 0, fontSize: "var(--font-size-heading-lg)", fontWeight: "var(--font-weight-semibold)" }}>{item.name}</h2>
      <span style={{ display: "flex", alignItems: "center", gap: "var(--space-inline-sm)" }}>
        <span style={{ color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-sm)" }}>{`${item.opened ? "Opened" : "Sealed"} · Use by ${formatDay(expiryOf(item))}`}</span>
        {label ? <Badge tone={label === "Use today" ? "Warning" : "Info"} emphasis="Subtle" label={label} /> : null}
      </span>
      <Button variant="Link" size="MD" label="Edit details" onClick={onEdit} />
    </div>
  );
}

function TimesGroup({ node, selected, full, error, onToggle, onAdd }: { node: RefObject<HTMLDivElement | null>; selected: string[]; full: boolean; error: boolean; onToggle: (window: string) => void; onAdd: () => void }) {
  const described = error ? "share-time-error" : full ? "share-time-limit" : undefined;
  return (
    <div ref={node} role="group" tabIndex={-1} aria-labelledby="share-times" aria-describedby={described} aria-invalid={error || undefined} style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)" }}>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "var(--space-inline-sm)" }}>
        <h2 id="share-times" style={{ margin: 0, fontSize: "var(--font-size-heading-sm)", fontWeight: "var(--font-weight-semibold)" }}>When can they pick it up?</h2>
        <span aria-live="polite" style={{ color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-sm)" }}>{`${selected.length} of ${TIME_MAX}`}</span>
      </div>
      <p style={{ margin: 0, color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-sm)" }}>Pick up to 3 times. They&apos;ll choose one.</p>
      {WINDOWS.map((window) => {
        const on = selected.includes(window);
        return <Chip key={window} block label={window} selected={on ? "True" : "False"} showLeadingIcon role="checkbox" aria-checked={on} state={!on && full ? "Disabled" : "Default"} onClick={() => onToggle(window)} />;
      })}
      {full ? <p id="share-time-limit" style={{ margin: 0, color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-sm)" }}>You can offer up to 3 times.</p> : null}
      {error ? <p id="share-time-error" style={{ margin: 0, color: "var(--color-status-error-text)", fontSize: "var(--font-size-body-sm)" }}>Pick at least one time.</p> : null}
      <Button variant="Link" size="MD" label="Add another time" leadingIcon leadingIconSwap={<PlusIcon />} onClick={onAdd} style={{ alignSelf: "flex-start" }} />
    </div>
  );
}

function AddressRow({ line }: { line: string }) {
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)" }}>
      <h2 style={{ margin: 0, fontSize: "var(--font-size-heading-sm)", fontWeight: "var(--font-weight-semibold)" }}>Pickup address</h2>
      <button type="button" onClick={() => go("/account/address")} style={{ marginInline: "calc(var(--space-inset-md) * -1)", padding: 0, border: "none", background: "transparent", textAlign: "left", cursor: "pointer", color: "inherit" }}>
        <ListItem lines="Two" title={line} supporting="Shared only with the neighbor you accept." showAvatar={false} showMeta={false} />
      </button>
    </section>
  );
}

function WhoGetsIt({ on, radius, onChange }: { on: boolean; radius: string; onChange: (on: boolean) => void }) {
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)" }}>
      <h2 style={{ margin: 0, fontSize: "var(--font-size-heading-sm)", fontWeight: "var(--font-weight-semibold)" }}>Who gets it</h2>
      <Switch label="Auto-accept the first verified neighbor" description="Off: you choose from the requests. On: faster, but you don't pick." showDescription selection={on ? "On" : "Off"} onChange={onChange} />
      <p style={{ margin: 0, color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-sm)" }}>{`Visible to neighbors within ${radius}.`}</p>
    </section>
  );
}

function DiscardDialog({ onKeep, onDiscard }: { onKeep: () => void; onDiscard: () => void }) {
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 5, display: "grid", placeItems: "center", padding: "var(--space-inset-lg)", background: "color-mix(in srgb, var(--color-background-inverse) calc(var(--opacity-scrim) * 100%), transparent)" }}>
      <Dialog title="Discard this post?" body="The photo, times, and note on this post will be lost." confirmLabel="Discard" cancelLabel="Keep editing" showClose={false} cancelVariant="Secondary" confirmVariant="Primary" actionSize="MD" fillActions onCancel={onKeep} onConfirm={onDiscard} />
    </div>
  );
}

function ShareToast({ title, tone, onClose }: { title: string; tone: "Info" | "Success" | "Warning" | "Error"; onClose: () => void }) {
  return (
    <div style={{ position: "fixed", right: "var(--space-inset-md)", bottom: "calc(var(--size-control-lg) + var(--space-inset-md) + var(--space-inset-md))", left: "var(--space-inset-md)", zIndex: 4 }}>
      <Toast tone={tone} title={title} showBody={false} showAction={false} onClose={onClose} />
    </div>
  );
}

function ShareMissing() {
  return (
    <ScreenFrame header={<ShareBar title="Share with neighbors" onClose={() => go("/fridge")} />}>
      <p style={{ margin: 0, padding: "var(--space-inset-md)", fontSize: "var(--font-size-body-sm)" }}>This item isn&apos;t in your fridge.</p>
    </ScreenFrame>
  );
}

