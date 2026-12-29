"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { confirmedHandoffs, isVerified } from "../../lib/fridge/account";
import { expiryOf, formatDay } from "../../lib/fridge/logic";
import { go, goReplace } from "../../lib/fridge/navigate";
import { radiusLabel, type FoodCardPost } from "../../lib/fridge/nearby";
import { GIVING } from "../../lib/fridge/sharing";
import { useFridge } from "../../lib/fridge/store";
import { CheckIcon, ClockIcon, CloseIcon, EllipsisVerticalIcon, LockIcon, SpinnerIcon, UserIcon } from "../../lib/icons";
import { BottomSheet } from "../ui/bottom-sheet";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { Confetti } from "../ui/confetti";
import { Dialog } from "../ui/dialog";
import { IconButton } from "../ui/icon-button";
import { Media } from "../ui/media";
import { MenuItem } from "../ui/menu-item";
import { Separator } from "../ui/separator";
import { FoodCard } from "./nearby-deck";
import { ScreenFrame } from "./screen-frame";
import { SheetOverlay } from "./sheet-overlay";

const NEXT = [
  "A neighbor picks one of your times.",
  "You accept, and we share your address.",
  "They confirm pickup, you get 10 points.",
];

let pendingArrival: string | null = null;

function takeArrival(postId: string): boolean {
  if (typeof window === "undefined") return false;
  const url = new URL(window.location.href);
  if (url.searchParams.get("just-posted") === "1") {
    pendingArrival = postId;
    url.searchParams.delete("just-posted");
    const query = url.searchParams.toString();
    window.history.replaceState(window.history.state, "", query ? `${url.pathname}?${query}` : url.pathname);
  }
  return pendingArrival === postId;
}

export function MyPostScreen({ postId }: { postId: string }) {
  const store = useFridge();
  const stored = store.items.find((entry) => entry.id === postId);
  const item = stored?.postId ? stored : stored && GIVING.some((row) => row.id === postId) ? { ...stored, postId } : undefined;
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [menu, setMenu] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [preview, setPreview] = useState(false);
  const [arrived, setArrived] = useState(false);
  const [confetti, setConfetti] = useState(false);
  const [reduced, setReduced] = useState(false);
  const back = () => go("/fridge?tab=sharing");

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const show = takeArrival(postId);
    setReduced(prefersReduced);
    setArrived(show);
    setConfetti(show && !prefersReduced);
    return () => {
      window.setTimeout(() => {
        pendingArrival = null;
      }, 0);
    };
  }, [postId]);

  useEffect(() => {
    if (arrived) titleRef.current?.focus();
  }, [arrived]);

  if (!item) {
    return (
      <ScreenFrame header={<PostBar titleAs="h1" onClose={() => go("/fridge")} />}>
        <p style={{ margin: 0, padding: "var(--space-inset-md)", fontSize: "var(--font-size-body-sm)" }}>This post isn&apos;t available.</p>
      </ScreenFrame>
    );
  }

  const firstPost = store.items.filter((entry) => entry.postId).length <= 1;
  const face: FoodCardPost = {
    name: item.name,
    image: item.image ?? "",
    initial: store.user.initials,
    distanceM: 0,
    area: store.address.district,
    useBy: formatDay(expiryOf(item)),
    giver: store.user.name,
    handoffs: confirmedHandoffs(store.points),
    verified: isVerified(store.user),
  };

  function removePost() {
    if (!item) return;
    store.save(item.id, { postId: undefined, offerWindows: undefined, autoAccept: undefined, offerNote: undefined });
    goReplace("/fridge");
  }

  return (
    <>
      <ScreenFrame
        header={<PostBar titleAs={arrived ? "span" : "h1"} menu={menu} onClose={back} onMenu={() => setMenu((open) => !open)} onEdit={() => go(`/share/${item.id}`)} onRemove={() => { setMenu(false); setConfirm(true); }} />}
        footer={
          <div style={{ padding: "var(--space-inset-md)", borderTop: "var(--border-hairline) solid var(--color-border-subtle)", background: "var(--color-background-surface)" }}>
            <Button variant="Primary" size="LG" label="Back to my fridge" style={{ width: "100%" }} onClick={back} />
          </div>
        }
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-lg)", padding: "var(--space-inset-sm) var(--space-inset-md)" }}>
          {arrived ? <SuccessBlock node={titleRef} radius={radiusLabel(store.settings.radius)} reduced={reduced} /> : null}
          <WaitingRow />
          <Summary itemName={item.name} image={item.image} useBy={formatDay(expiryOf(item))} windows={item.offerWindows ?? []} auto={Boolean(item.autoAccept)} onPreview={() => setPreview(true)} />
          {arrived && firstPost ? <NextSteps /> : null}
        </div>
      </ScreenFrame>
      {confetti ? <Confetti onDone={() => setConfetti(false)} /> : null}
      {confirm ? <RemoveDialog onKeep={() => setConfirm(false)} onRemove={removePost} /> : null}
      {preview ? <PreviewSheet post={face} onClose={() => setPreview(false)} /> : null}
    </>
  );
}

function SuccessBlock({ node, radius, reduced }: { node: RefObject<HTMLHeadingElement | null>; radius: string; reduced: boolean }) {
  return (
    <section className={reduced ? "ds-fade-in" : undefined} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "var(--space-inset-sm)", textAlign: "center" }}>
      <span aria-hidden="true" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "var(--spacing-48)", height: "var(--spacing-48)", borderRadius: "var(--radius-pill)", background: "var(--color-status-success-bg)", color: "var(--color-icon-success)" }}>
        <CheckIcon size="var(--size-icon-lg)" />
      </span>
      <h1 ref={node} tabIndex={-1} style={{ margin: 0, fontSize: "var(--font-size-heading-lg)", fontWeight: "var(--font-weight-semibold)", outline: "none" }}>Your post is live</h1>
      <p style={{ margin: 0, color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-sm)" }}>{`Neighbors within ${radius} can see it. We'll let you know when someone asks.`}</p>
    </section>
  );
}

function WaitingRow() {
  return (
    <div aria-live="polite" style={{ display: "flex", alignItems: "center", gap: "var(--space-inline-sm)" }}>
      <span aria-hidden="true" style={{ display: "inline-flex", color: "var(--color-icon-secondary)" }}><SpinnerIcon /></span>
      <span style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-xs)" }}>
        <span style={{ fontSize: "var(--font-size-body-sm)", fontWeight: "var(--font-weight-semibold)" }}>Waiting for requests</span>
        <span style={{ color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-xs)" }}>You&apos;ll choose who picks it up.</span>
      </span>
    </div>
  );
}

function Summary({ itemName, image, useBy, windows, auto, onPreview }: { itemName: string; image?: string; useBy: string; windows: string[]; auto: boolean; onPreview: () => void }) {
  const times = windows.join(" · ");
  return (
    <Card variant="Outlined" showBadge={false} showAction={false}>
      <div style={{ display: "flex", alignItems: "center", gap: "var(--space-inline-sm)" }}>
        <span style={{ width: "var(--spacing-64)", height: "var(--spacing-64)", flexShrink: 0, ["--size-media-w" as string]: "100%", ["--size-media-h" as string]: "100%" }}>
          <Media alt="" src={image} radius="var(--radius-card)" />
        </span>
        <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "var(--space-stack-xs)", minWidth: 0 }}>
          <span style={{ fontSize: "var(--font-size-body-sm)", fontWeight: "var(--font-weight-semibold)" }}>{itemName}</span>
          <span style={{ color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-xs)" }}>{`Use by ${useBy}`}</span>
          <Button variant="Link" size="SM" label="How neighbors see it" onClick={onPreview} />
        </span>
      </div>
      <Separator showLabel={false} />
      <InfoRow icon={<ClockIcon size="var(--size-icon-lg)" />} text={times} />
      <InfoRow icon={<UserIcon size="var(--size-icon-lg)" />} text={auto ? "Auto-accept is on" : "You choose from the requests"} />
      <InfoRow icon={<LockIcon size="var(--size-icon-lg)" />} text="Your address is shared only with the neighbor you accept." />
    </Card>
  );
}

function InfoRow({ icon, text }: { icon: ReactNode; text: string }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-start", gap: "var(--space-inline-sm)" }}>
      <span aria-hidden="true" style={{ display: "inline-flex", flexShrink: 0, color: "var(--color-icon-secondary)" }}>{icon}</span>
      <span style={{ fontSize: "var(--font-size-body-sm)", color: "var(--color-text-primary)" }}>{text}</span>
    </div>
  );
}

function NextSteps() {
  return (
    <ol style={{ margin: 0, paddingInlineStart: "var(--space-inset-lg)", display: "flex", flexDirection: "column", gap: "var(--space-inset-sm)", color: "var(--color-text-primary)", fontSize: "var(--font-size-body-sm)" }}>
      {NEXT.map((step) => <li key={step}>{step}</li>)}
    </ol>
  );
}

function PreviewSheet({ post, onClose }: { post: FoodCardPost; onClose: () => void }) {
  return (
    <SheetOverlay onClose={onClose}>
      {(close) => (
        <BottomSheet title="How neighbors see it" onClose={close} footer={<></>}>
          <FoodCard post={post} quiet />
        </BottomSheet>
      )}
    </SheetOverlay>
  );
}

function PostBar({ titleAs, menu = false, onClose, onMenu, onEdit, onRemove }: { titleAs: "h1" | "span"; menu?: boolean; onClose: () => void; onMenu?: () => void; onEdit?: () => void; onRemove?: () => void }) {
  const Title = titleAs;
  return (
    <header style={{ position: "relative", display: "flex", alignItems: "center", gap: "var(--space-inline-sm)", padding: "var(--space-stack-sm) var(--space-inset-md)" }}>
      <IconButton variant="Ghost" size="MD" aria-label="Close" icon={<CloseIcon />} onClick={onClose} />
      <Title style={{ margin: 0, flex: 1, fontSize: "var(--font-size-heading-sm)", fontWeight: "var(--font-weight-semibold)" }}>Your post</Title>
      {onMenu ? <IconButton variant="Ghost" size="MD" aria-label="More" aria-haspopup="menu" aria-expanded={menu} icon={<EllipsisVerticalIcon />} onClick={onMenu} /> : null}
      {menu ? (
        <>
          <button type="button" aria-label="Close menu" onClick={onMenu} style={{ position: "fixed", inset: 0, border: "none", background: "transparent" }} />
          <div role="menu" aria-label="Post actions" style={{ position: "absolute", top: "var(--spacing-48)", right: "var(--space-inset-md)", zIndex: 2, minWidth: "var(--spacing-128)", background: "var(--color-background-surface)", borderRadius: "var(--radius-card)", boxShadow: "var(--elevation-4)", padding: "var(--space-inset-xs)" }}>
            <MenuItem label="Edit post" onClick={onEdit} />
            <MenuItem label="Remove post" onClick={onRemove} />
          </div>
        </>
      ) : null}
    </header>
  );
}

function RemoveDialog({ onKeep, onRemove }: { onKeep: () => void; onRemove: () => void }) {
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 5, display: "grid", placeItems: "center", padding: "var(--space-inset-lg)", background: "color-mix(in srgb, var(--color-background-inverse) calc(var(--opacity-scrim) * 100%), transparent)" }}>
      <Dialog title="Remove this post?" body="Neighbors will no longer see it, and it leaves Sharing." confirmLabel="Remove post" cancelLabel="Keep it" showClose={false} cancelVariant="Secondary" confirmVariant="Primary" actionSize="MD" fillActions onCancel={onKeep} onConfirm={onRemove} />
    </div>
  );
}
