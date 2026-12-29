"use client";

import { useRef, type KeyboardEvent } from "react";
import { distanceLabel, type NearbyPost } from "../../lib/fridge/nearby";
import { Button } from "../ui/button";
import { FoodCard } from "./nearby-deck";

export function NearbyGrid({
  posts,
  selected,
  onOpen,
  onSkip,
  onWant,
}: {
  posts: NearbyPost[];
  selected?: string | null;
  onOpen: (id: string) => void;
  onSkip: (id: string) => void;
  onWant: (id: string) => void;
}) {
  const grid = useRef<HTMLDivElement>(null);

  function move(event: KeyboardEvent<HTMLDivElement>) {
    const cards = [...(grid.current?.querySelectorAll<HTMLElement>("[data-nearby-grid-card]") ?? [])];
    const current = document.activeElement instanceof HTMLElement ? document.activeElement.closest("[data-nearby-grid-card]") : null;
    const index = cards.indexOf(current as HTMLElement);
    if (index < 0) return;
    const columns = grid.current ? getComputedStyle(grid.current).gridTemplateColumns.split(" ").length : 1;
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : event.key === "ArrowDown" ? columns : event.key === "ArrowUp" ? -columns : 0;
    if (!step) return;
    const next = cards[index + step]?.querySelector<HTMLElement>("[data-nearby-open]");
    if (!next) return;
    event.preventDefault();
    next.focus();
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-md)" }}>
      <p style={{ margin: 0, padding: "0 var(--space-inset-md)", color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-sm)" }}>
        {posts.length} items near you · sorted by distance
      </p>
      <div ref={grid} className="nearby-grid" role="list" onKeyDown={move}>
        {posts.map((post) => (
          <GridCard key={post.id} post={post} selected={selected === post.id} onOpen={() => onOpen(post.id)} onSkip={() => onSkip(post.id)} onWant={() => onWant(post.id)} />
        ))}
      </div>
    </div>
  );
}

function GridCard({ post, selected, onOpen, onSkip, onWant }: { post: NearbyPost; selected: boolean; onOpen: () => void; onSkip: () => void; onWant: () => void }) {
  return (
    <article role="listitem" data-nearby-grid-card="">
      <FoodCard
        post={post}
        quiet
        selected={selected}
        onActivate={onOpen}
        activateLabel={`${post.name}, ${distanceLabel(post.distanceM)}`}
        actions={
          <div style={{ display: "flex", gap: "var(--space-inline-sm)", padding: "0 var(--space-inset-md) var(--space-inset-md)" }}>
            <Button variant="Secondary" size="SM" label="Skip" onClick={onSkip} style={{ flex: "1 1 0" }} />
            <Button variant="Primary" size="SM" label="I want it" onClick={onWant} style={{ flex: "1 1 0" }} />
          </div>
        }
      />
    </article>
  );
}
