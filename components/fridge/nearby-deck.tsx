"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cardAnnouncement, cardMeta, giverTrust, type FoodCardPost, type NearbyPost } from "../../lib/fridge/nearby";
import { CloseIcon, HeartIcon, ShieldIcon } from "../../lib/icons";
import { Avatar } from "../ui/avatar";
import { Button } from "../ui/button";
import { IconButton } from "../ui/icon-button";
import { Media } from "../ui/media";

const TILT = 8;
const STAMP = 12;
const COMMIT = 0.4;
const STAMP_FROM = 0.25;
const TAP = 8;
const CARD_HEIGHT = "calc(100% - var(--spacing-24))";

export function NearbyDeck({
  cards,
  flyOut,
  held = false,
  onSkip,
  onWant,
  onOpen,
  onFlyOutEnd,
}: {
  cards: NearbyPost[];
  flyOut: boolean;
  held?: boolean;
  onSkip: () => void;
  onWant: () => void;
  onOpen: (id: string) => void;
  onFlyOutEnd: () => void;
}) {
  const reduced = useReducedMotion();
  const top = cards[0];
  const cardRef = useRef<HTMLElement>(null);
  const origin = useRef<{ x: number; y: number } | null>(null);
  const moved = useRef(false);
  const leaving = useRef<"left" | "right" | null>(null);
  const onEnd = useRef(onFlyOutEnd);
  onEnd.current = onFlyOutEnd;
  const [x, setX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [animate, setAnimate] = useState(true);

  useEffect(() => {
    if (!flyOut || !top) return;
    if (reduced) {
      onEnd.current();
      return;
    }
    leaving.current = "right";
    setAnimate(true);
    setX((cardRef.current?.offsetWidth ?? 1) * 1.2);
  }, [flyOut, top, reduced]);

  if (!top) return null;

  const width = cardRef.current?.offsetWidth || 1;
  const progress = x / width;
  const magnitude = Math.abs(progress);
  const stampOpacity = magnitude <= STAMP_FROM ? 0 : Math.min(1, (magnitude - STAMP_FROM) / (COMMIT - STAMP_FROM));
  const want = progress >= 0;

  function settle(direction: "left" | "right") {
    leaving.current = null;
    setAnimate(false);
    setX(0);
    if (direction === "left") onSkip();
    else onEnd.current();
    requestAnimationFrame(() => setAnimate(true));
  }

  function skip() {
    if (leaving.current) return;
    if (reduced) {
      onSkip();
      return;
    }
    leaving.current = "left";
    setAnimate(true);
    setX(-(cardRef.current?.offsetWidth || 1) * 1.2);
  }

  return (
    <div
      tabIndex={0}
      aria-label="Nearby food"
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          skip();
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          onWant();
        } else if (event.key === "Enter" && event.target === event.currentTarget) {
          event.preventDefault();
          onOpen(top.id);
        }
      }}
      style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "stretch", gap: "var(--space-stack-md)", minHeight: 0, width: "100%", boxSizing: "border-box", paddingInline: "var(--space-inset-md)", paddingBottom: "var(--space-inset-sm)", outline: "none" }}
    >
      <div style={{ position: "relative", width: "100%", flex: 1, minHeight: "calc(var(--spacing-128) * 2 + var(--spacing-80))" }}>
        {held ? null : cards.slice(1, 3).map((post, index) => (
          <div key={post.id} aria-hidden="true" inert style={peekStyle(index === 0 ? 1 : 2)}>
            <FoodCard post={post} />
          </div>
        ))}
        <div key={top.id} className="ds-card-in" style={{ position: "absolute", inset: "0 0 auto 0", height: CARD_HEIGHT }}>
        <article
          ref={cardRef}
          data-nearby-card=""
          aria-label={cardAnnouncement(top)}
          onPointerDown={(event) => {
            if (event.button !== 0 || (event.target as HTMLElement).closest("button")) return;
            if (document.documentElement.dataset.sliding) return;
            origin.current = { x: event.clientX, y: event.clientY };
            moved.current = false;
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={(event) => {
            if (!origin.current || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
            const dx = event.clientX - origin.current.x;
            if (Math.abs(dx) < TAP && !moved.current) return;
            moved.current = true;
            setDragging(true);
            setAnimate(false);
            setX(dx);
          }}
          onPointerUp={(event) => {
            if (!origin.current) return;
            const dx = event.clientX - origin.current.x;
            origin.current = null;
            setDragging(false);
            setAnimate(true);
            if (!moved.current) {
              onOpen(top.id);
              return;
            }
            const cardWidth = event.currentTarget.offsetWidth || 1;
            if (dx > cardWidth * COMMIT) {
              setX(0);
              onWant();
              return;
            }
            if (dx < -cardWidth * COMMIT) {
              skip();
              return;
            }
            setX(0);
          }}
          onPointerCancel={() => {
            origin.current = null;
            setDragging(false);
            setAnimate(true);
            setX(0);
          }}
          onTransitionEnd={(event) => {
            if (event.propertyName === "transform" && leaving.current) settle(leaving.current);
          }}
          style={{
            position: "relative",
            height: "100%",
            visibility: held ? "hidden" : "visible",
            touchAction: "none",
            transform: `translateX(${x}px) rotate(${reduced ? 0 : Math.max(-TILT, Math.min(TILT, progress * TILT))}deg)`,
            transition: dragging || !animate ? "none" : leaving.current ? "transform var(--motion-duration-base) var(--motion-ease-standard)" : "transform var(--motion-duration-fast) var(--motion-ease-standard)",
          }}
        >
          <FoodCard post={top} onOpen={() => onOpen(top.id)} />
          <span
            aria-hidden="true"
            style={{
              position: "absolute",
              top: "var(--spacing-40)",
              left: want ? "var(--spacing-64)" : "auto",
              right: want ? "auto" : "var(--spacing-64)",
              opacity: reduced ? 0 : stampOpacity,
              transform: `rotate(${want ? -STAMP : STAMP}deg)`,
              padding: "var(--space-inset-sm) var(--space-inset-md)",
              borderRadius: "var(--radius-control)",
              border: "var(--border-focus-ring) solid var(--color-text-primary)",
              background: want ? "var(--color-action-on-action)" : "var(--color-background-surface)",
              color: "var(--color-text-primary)",
              fontSize: "var(--font-size-heading-base)",
              fontWeight: "var(--font-weight-semibold)",
            }}
          >
            {want ? "I want it" : "Skip"}
          </span>
        </article>
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "center", gap: "var(--spacing-48)" }}>
        <LabeledControl label="Skip">
          <IconButton variant="Secondary" size="LG" state={dragging && x < -TAP ? "Active" : "Default"} aria-label="Skip" icon={<CloseIcon size="var(--size-icon-lg)" />} onClick={skip} />
        </LabeledControl>
        <LabeledControl label="I want it">
          <IconButton variant="Primary" size="XL" state={dragging && x > TAP ? "Active" : "Default"} aria-label="I want it" icon={<HeartIcon />} onClick={onWant} />
        </LabeledControl>
      </div>
    </div>
  );
}

export function FoodCard({ post, onOpen, quiet = false, selected = false, actions, onActivate, activateLabel }: { post: FoodCardPost; onOpen?: () => void; quiet?: boolean; selected?: boolean; actions?: ReactNode; onActivate?: () => void; activateLabel?: string }) {
  const details = (
    <>
      <span style={{ position: "relative", flex: quiet ? undefined : 1, height: quiet ? "var(--size-media-h)" : undefined, minHeight: 0, display: "block", width: "100%" }}>
        <span style={{ position: "absolute", inset: 0, ["--size-media-w" as string]: "100%", ["--size-media-h" as string]: "100%" }}>
          <Media alt={onOpen ? post.name : ""} src={post.image} radius="0" />
        </span>
      </span>
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)", padding: "var(--space-inset-md)" }}>
        <h2 style={{ margin: 0, fontSize: "var(--font-size-body-base)", fontWeight: "var(--font-weight-semibold)", color: "var(--color-text-primary)" }}>{post.name}</h2>
        <p style={{ margin: 0, fontSize: "var(--font-size-body-xs)", color: "var(--color-text-secondary)" }}>{cardMeta(post)}</p>
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-inline-sm)" }}>
          <Avatar size="SM" initials={post.initial} />
          {quiet ? (
            <span style={{ display: "inline-flex", alignItems: "center", gap: "var(--space-inline-sm)", color: "var(--color-text-brand)", fontSize: "var(--font-size-body-xs)", fontWeight: "var(--font-weight-semibold)" }}>
              <ShieldIcon />
              {giverTrust(post)}
            </span>
          ) : (
            <Button
              variant="Link"
              size="XS"
              label={giverTrust(post)}
              leadingIcon
              leadingIconSwap={<ShieldIcon />}
              onClick={(event) => {
                event.stopPropagation();
                onOpen?.();
              }}
            />
          )}
        </div>
      </div>
    </>
  );
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: quiet ? "auto" : "100%",
        overflow: "hidden",
        borderRadius: "var(--radius-card)",
        background: "var(--color-background-surface)",
        border: selected ? "var(--border-focus-ring) solid var(--color-action-primary)" : "var(--border-hairline) solid var(--color-border-subtle)",
      }}
    >
      {onActivate ? (
        <button
          type="button"
          data-nearby-open=""
          aria-pressed={selected}
          aria-label={activateLabel}
          onClick={onActivate}
          style={{ display: "block", width: "100%", padding: 0, border: "none", background: "transparent", textAlign: "left", color: "inherit", font: "inherit", cursor: "pointer" }}
        >
          {details}
        </button>
      ) : (
        details
      )}
      {actions}
    </div>
  );
}

function LabeledControl({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "var(--space-stack-xs)" }}>
      {children}
      <span style={{ fontSize: "var(--font-size-body-xs)", fontWeight: "var(--font-weight-semibold)", color: "var(--color-text-secondary)" }}>{label}</span>
    </div>
  );
}

function peekStyle(depth: 1 | 2): CSSProperties {
  const inset = depth === 1 ? "var(--spacing-12)" : "var(--spacing-20)";
  return {
    position: "absolute",
    left: inset,
    right: inset,
    top: depth === 1 ? "var(--spacing-12)" : "var(--spacing-24)",
    height: CARD_HEIGHT,
    pointerEvents: "none",
    transform: `scale(${depth === 1 ? 0.96 : 0.92})`,
  };
}

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduced(query.matches);
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, []);
  return reduced;
}
