"use client";

import { useSearchParams } from "next/navigation";
import { go, goBack } from "../../lib/fridge/navigate";
import { useEffect, useRef, useState } from "react";
import { isWideLayout, useLayoutMode } from "../../lib/fridge/layout";
import { deckView, NEARBY_FILTERS, RADII, radiusLabel, type NearbyFilter, type NearbyPost, type Radius } from "../../lib/fridge/nearby";
import { requestedIds } from "../../lib/fridge/sharing";
import { useFridge } from "../../lib/fridge/store";
import { ChevronIcon, CloseIcon } from "../../lib/icons";
import { BottomSheet } from "../ui/bottom-sheet";
import { Button } from "../ui/button";
import { Chip } from "../ui/chip";
import { IconButton } from "../ui/icon-button";
import { EmptyState } from "../ui/empty-state";
import { Media } from "../ui/media";
import { Slider, type SliderPosition } from "../ui/slider";
import { Toast } from "../ui/toast";
import { NearbyDeck } from "./nearby-deck";
import { NearbyGrid } from "./nearby-grid";
import { NearbyFlight, type CardFlight } from "./nearby-flight";
import { ScreenFrame } from "./screen-frame";
import { SheetOverlay } from "./sheet-overlay";
import { TabBar } from "./tab-bar";
import "../ui/sheet.css";

// TODO: loading and location-off are not designed. Do not invent those screens.

export function NearbyScreen() {
  const { requests, cancelled, sendRequest, settings, setRadius } = useFridge();
  const radius = settings.radius;
  const [category, setCategory] = useState<NearbyFilter>("All");
  const [skipped, setSkipped] = useState<string[]>([]);
  const [sheet, setSheet] = useState<NearbyPost | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [flyOut, setFlyOut] = useState(false);
  const [toastGiver, setToastGiver] = useState<string | null>(null);
  const [radiusOpen, setRadiusOpen] = useState(false);
  const [flight, setFlight] = useState<CardFlight | null>(null);
  const pending = useRef<{ post: NearbyPost; window: string } | null>(null);
  const requested = requestedIds(requests, cancelled);
  const view = deckView({ radius, category, skipped, requested });
  const top = view.cards[0];
  const mode = useLayoutMode();
  const wide = isWideLayout(mode);
  const params = useSearchParams();
  const selectedPost = params.get("post");
  function openRadius() {
    if (mode === "mobile") setRadiusOpen(true);
    else if (params.get("panel") !== "radius") go("/nearby?panel=radius");
  }

  function openPost(id: string) {
    go(wide ? `/nearby?post=${id}` : `/post/${id}`);
  }

  function openTime(post: NearbyPost) {
    setPicked(null);
    if (wide) {
      setSheet(post);
      return;
    }
    if (flight) return;
    const card = document.querySelector("[data-nearby-card]");
    const tab = document.querySelector("nav[aria-label='Primary'] a[href='/fridge'] svg");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !(card instanceof HTMLElement) || !(tab instanceof Element)) {
      setSheet(post);
      return;
    }
    setFlight({ post, from: card.getBoundingClientRect(), to: tab.getBoundingClientRect(), phase: "fly" });
  }

  useEffect(() => {
    if (flight?.phase !== "load") return;
    const post = flight.post;
    const wait = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--motion-duration-slow")) || 300;
    const timer = window.setTimeout(() => {
      setSheet(post);
      setFlight(null);
    }, wait);
    return () => window.clearTimeout(timer);
  }, [flight]);

  function confirmRequest() {
    if (!sheet || !picked) return;
    pending.current = { post: sheet, window: picked };
    setSheet(null);
    setPicked(null);
    if (wide) finishFlyOut();
    else setFlyOut(true);
  }

  function finishFlyOut() {
    const next = pending.current;
    setFlyOut(false);
    pending.current = null;
    if (!next) return;
    sendRequest({
      id: next.post.id,
      name: next.post.name,
      giver: next.post.giver,
      image: next.post.image,
      window: next.window,
      status: "sent",
      chatId: next.post.chatId,
      quantity: next.post.quantity,
      category: next.post.category,
      form: next.post.form,
    });
    setToastGiver(next.post.giver);
  }

  return (
    <>
    <ScreenFrame
      scroll={wide}
      header={
        <div className="nearby-head">
          <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "var(--space-inline-md)", padding: "var(--space-inset-md)" }}>
            <h1 data-page-title="" style={{ margin: 0, fontSize: "var(--font-size-heading-lg)", fontWeight: "var(--font-weight-semibold)", color: "var(--color-text-primary)" }}>Nearby</h1>
            <Chip label={radiusLabel(radius)} trailing={<ChevronIcon size="var(--size-icon-sm)" />} onClick={openRadius} />
          </header>
          <div className="nearby-cats" role="radiogroup" aria-label="Category" style={{ display: "flex", alignItems: "center", gap: "var(--space-inline-sm)", overflowX: "auto", scrollbarWidth: "none" }}>
        {NEARBY_FILTERS.map((filter) => (
          <Chip
            key={filter}
            label={filter}
            selected={category === filter ? "True" : "False"}
            role="radio"
            aria-checked={category === filter}
            onClick={() => setCategory(filter)}
          />
        ))}
          </div>
        </div>
      }
      footer={<TabBar active="/nearby" />}
    >
      {wide && view.mode === "deck" ? (
        <NearbyGrid
          posts={view.cards}
          selected={selectedPost}
          onOpen={openPost}
          onSkip={(id) => setSkipped((current) => (current.includes(id) ? current : [...current, id]))}
          onWant={(id) => {
            const post = view.cards.find((card) => card.id === id);
            if (post) openTime(post);
          }}
        />
      ) : null}
      {!wide && view.mode === "deck" && top ? (
        <div className="nearby-deck" style={{ display: "flex", flex: 1, minHeight: 0 }}>
        <NearbyDeck
          cards={view.cards}
          flyOut={flyOut}
          held={flight !== null}
          onSkip={() => setSkipped((current) => (current.includes(top.id) ? current : [...current, top.id]))}
          onWant={() => openTime(top)}
          onOpen={openPost}
          onFlyOutEnd={finishFlyOut}
        />
        </div>
      ) : null}
      {view.mode === "caught-up" ? (
        <CaughtUp radius={radius} skippedCount={view.skippedCount} onWiden={() => setRadius(2000)} onRestore={() => setSkipped([])} />
      ) : null}
      {view.mode === "empty-category" ? (
        <EmptyState
          showIcon={false}
          showAction={false}
          title="TODO: an empty category is not designed."
          body="Nothing in this category is within range."
          actions={<Button variant="Ghost" size="MD" label="Show all" onClick={() => setCategory("All")} />}
        />
      ) : null}
    </ScreenFrame>
      {sheet ? (
        <TimeSheet
          modal={wide}
          post={sheet}
          picked={picked}
          onPick={setPicked}
          onClose={() => {
            setSheet(null);
            setPicked(null);
          }}
          onRequest={confirmRequest}
        />
      ) : null}
      {flight ? <NearbyFlight flight={flight} onLanded={() => setFlight((current) => (current ? { ...current, phase: "load" } : current))} /> : null}
      {radiusOpen ? <RadiusSheet radius={radius} onChange={setRadius} onClose={() => setRadiusOpen(false)} /> : null}
      {toastGiver ? (
        <div style={{ position: "fixed", left: "var(--space-inset-md)", right: "var(--space-inset-md)", bottom: "calc(var(--size-control-xl) + var(--spacing-40))", zIndex: 3 }}>
          <Toast
            key={toastGiver}
            tone="Success"
            title={`Request sent to ${toastGiver}`}
            showBody={false}
            showClose={false}
            showAction
            actionLabel="View"
            dismissAfter={4000}
            onClose={() => setToastGiver(null)}
            onAction={() => go("/fridge?tab=sharing", { notification: true })}
          />
        </div>
      ) : null}
    </>
  );
}

function CaughtUp({ radius, skippedCount, onWiden, onRestore }: { radius: Radius; skippedCount: number; onWiden: () => void; onRestore: () => void }) {
  return (
    <main style={{ flex: 1, display: "flex", alignItems: "center" }}>
      <EmptyState
        showIcon={false}
        showAction={false}
        title="You're all caught up"
        body={`You've seen everything within ${radiusLabel(radius)}. New items show up here as neighbors share them.`}
        actions={
          <div style={{ display: "flex", flexDirection: "column", alignItems: "stretch", gap: "var(--space-stack-sm)", width: "100%" }}>
            {radius < 2000 ? <Button variant="Secondary" size="MD" label="Widen to 2 km" onClick={onWiden} /> : null}
            {skippedCount > 0 ? <Button variant="Ghost" size="MD" label={`See skipped items (${skippedCount})`} onClick={onRestore} /> : null}
          </div>
        }
      />
    </main>
  );
}

function TimeSheet({
  modal,
  post,
  picked,
  onPick,
  onClose,
  onRequest,
}: {
  modal: boolean;
  post: NearbyPost;
  picked: string | null;
  onPick: (window: string) => void;
  onClose: () => void;
  onRequest: () => void;
}) {
  return (
    <SheetOverlay onClose={onClose} modal={modal}>
      {(close) => (
      <BottomSheet
        title={`Request from ${post.giver}`}
        onClose={close}
        footer={
          <footer style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)", padding: "var(--space-inset-md) var(--space-inset-lg) var(--space-inset-lg)" }}>
            <p style={{ margin: 0, textAlign: "center", color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-xs)" }}>{post.giver} picks who gets it. We tell you right away.</p>
            <Button variant="Primary" size="LG" label="Request" disabled={!picked} onClick={onRequest} />
          </footer>
        }
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-md)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "var(--space-inline-md)" }}>
            <span style={{ width: "var(--spacing-64)", height: "var(--spacing-64)", display: "block", flexShrink: 0, ["--size-media-w" as string]: "var(--spacing-64)", ["--size-media-h" as string]: "var(--spacing-64)" }}>
              <Media alt="" src={post.image} />
            </span>
            <div>
              <p style={{ margin: 0, fontSize: "var(--font-size-body-sm)", fontWeight: "var(--font-weight-semibold)", color: "var(--color-text-primary)" }}>{post.name}</p>
              <p style={{ margin: 0, fontSize: "var(--font-size-body-xs)", color: "var(--color-text-secondary)" }}>{post.giver} · Verified · ~{post.distanceM} m</p>
              <p style={{ margin: 0, fontSize: "var(--font-size-body-xs)", color: "var(--color-text-brand)" }}>Use by {post.useBy}</p>
            </div>
          </div>
          <div role="radiogroup" aria-label="When can you pick it up?" style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)" }}>
            <p style={{ margin: 0, fontSize: "var(--font-size-body-sm)", fontWeight: "var(--font-weight-semibold)", color: "var(--color-text-primary)" }}>When can you pick it up?</p>
            {post.windows.map((window) => (
              <Chip key={window} block label={window} selected={picked === window ? "True" : "False"} showLeadingIcon role="radio" aria-checked={picked === window} onClick={() => onPick(window)} />
            ))}
          </div>
        </div>
      </BottomSheet>
      )}
    </SheetOverlay>
  );
}

const RADIUS_POSITION: Record<Radius, SliderPosition> = { 500: "0%", 1000: "50%", 2000: "100%" };

function radiusAt(clientX: number, rect: DOMRect): Radius {
  const ratio = rect.width === 0 ? 0 : (clientX - rect.left) / rect.width;
  const index = Math.min(RADII.length - 1, Math.max(0, Math.round(ratio * (RADII.length - 1))));
  return RADII[index];
}

function RadiusControls({ radius, onChange }: { radius: Radius; onChange: (radius: Radius) => void }) {
  const track = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);

  function move(clientX: number) {
    const rect = track.current?.getBoundingClientRect();
    if (!rect) return;
    onChange(radiusAt(clientX, rect));
  }

  function step(direction: -1 | 1) {
    const index = RADII.indexOf(radius);
    const next = RADII[Math.min(RADII.length - 1, Math.max(0, index + direction))];
    onChange(next);
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-md)" }}>
      <p style={{ margin: 0, textAlign: "center", fontSize: "var(--font-size-heading-sm)", fontWeight: "var(--font-weight-semibold)", color: "var(--color-text-primary)" }}>{radiusLabel(radius)}</p>
      <div
        ref={track}
        role="slider"
        tabIndex={0}
        aria-label="Search radius"
        aria-valuemin={RADII[0]}
        aria-valuemax={RADII[RADII.length - 1]}
        aria-valuenow={radius}
        aria-valuetext={radiusLabel(radius)}
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          setDragging(true);
          move(event.clientX);
        }}
        onPointerMove={(event) => {
          if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
          move(event.clientX);
        }}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight" || event.key === "ArrowUp") {
            event.preventDefault();
            step(1);
          } else if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
            event.preventDefault();
            step(-1);
          } else if (event.key === "Home") {
            event.preventDefault();
            onChange(RADII[0]);
          } else if (event.key === "End") {
            event.preventDefault();
            onChange(RADII[RADII.length - 1]);
          }
        }}
        style={{ outline: "none", touchAction: "none", cursor: "pointer" }}
      >
        <Slider decorative position={RADIUS_POSITION[radius]} state={dragging ? "Dragging" : "Default"} />
      </div>
      <div aria-hidden="true" style={{ display: "flex", justifyContent: "space-between" }}>
        {RADII.map((stop) => (
          <span key={stop} style={{ fontSize: "var(--font-size-body-xs)", fontWeight: stop === radius ? "var(--font-weight-semibold)" : "var(--font-weight-regular)", color: stop === radius ? "var(--color-text-primary)" : "var(--color-text-secondary)" }}>
            {radiusLabel(stop)}
          </span>
        ))}
      </div>
    </div>
  );
}

function RadiusSheet({ radius, onChange, onClose }: { radius: Radius; onChange: (radius: Radius) => void; onClose: () => void }) {
  return (
    <SheetOverlay onClose={onClose}>
      {(close) => (
      <BottomSheet
        title="Search radius"
        onClose={close}
        footer={
          <footer style={{ padding: "var(--space-inset-md) var(--space-inset-lg) var(--space-inset-lg)" }}>
            <Button variant="Primary" size="LG" label="Done" onClick={close} style={{ width: "100%" }} />
          </footer>
        }
      >
        <RadiusControls radius={radius} onChange={onChange} />
      </BottomSheet>
      )}
    </SheetOverlay>
  );
}

export function RadiusPanel() {
  const { settings, setRadius } = useFridge();
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0 }}>
      <header style={{ display: "flex", alignItems: "center", gap: "var(--space-inline-sm)", padding: "var(--space-inset-md)" }}>
        <h2 style={{ margin: 0, flex: 1, fontSize: "var(--font-size-heading-sm)", fontWeight: "var(--font-weight-semibold)", color: "var(--color-text-primary)" }}>Search radius</h2>
        <IconButton variant="Ghost" size="MD" aria-label="Close" icon={<CloseIcon />} onClick={() => goBack()} />
      </header>
      <div style={{ padding: "var(--space-inset-lg) var(--space-inset-md)" }}>
        <RadiusControls radius={settings.radius} onChange={setRadius} />
      </div>
      <footer style={{ marginTop: "auto", padding: "var(--space-inset-md) var(--space-inset-lg) var(--space-inset-lg)" }}>
        <Button variant="Primary" size="LG" label="Done" onClick={() => goBack()} style={{ width: "100%" }} />
      </footer>
    </div>
  );
}
