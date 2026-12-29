"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { go, goBack } from "../../lib/fridge/navigate";
import { recipesForItem } from "../../lib/fridge/recipes";
import { dateSource, formatDay, freshness, freshnessLabel, isShareable, shareRestriction, expiryOf, type FridgeItem } from "../../lib/fridge/logic";
import { useFridge } from "../../lib/fridge/store";
import { resolveItem } from "../../lib/fridge/view";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { IconButton } from "../ui/icon-button";
import { Skeleton } from "../ui/skeleton";
import { Toast } from "../ui/toast";
import { ChevronLeftIcon, CloseIcon } from "../../lib/icons";
import { Photo } from "./bits";
import { EditSheet } from "./edit-sheet";
import { ScreenFrame } from "./screen-frame";

export function ItemScreen({ id, state, panel = false }: { id: string; state?: string; panel?: boolean }) {
  const store = useFridge();
  const resolved = resolveItem(store.items, id, state);
  const [sheet, setSheet] = useState(resolved.sheet);
  const [closedToast, setClosedToast] = useState<string | null>(null);
  const [solid, setSolid] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);
  const item = resolved.item;

  useEffect(() => {
    const node = heroRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setSolid(!entry.isIntersecting), { threshold: 0 });
    observer.observe(node);
    return () => observer.disconnect();
  }, [item]);

  if (resolved.loading) return <ItemLoading onBack={() => go("/fridge")} />;
  if (!item) return <ItemMissing onBack={() => go("/fridge")} />;

  return (
    <ScreenFrame
      overlay
      solid={solid}
      header={<ItemNav close={panel} onBack={() => goBack()} onEdit={() => setSheet(true)} />}
      footer={<ItemActions item={item} onShare={() => go(`/share/${item.id}`)} onPost={() => go(`/my-post/${item.postId}`)} onUse={() => {
          const recipe = recipesForItem(item.id, store.items)[0];
          if (recipe) go(`/recipe/${recipe.id}`);
          else {
            store.remove(item.id);
            go("/fridge?state=used");
          }
        }} onUsed={() => { store.remove(item.id); go("/fridge?state=used"); }} onRemove={() => { store.remove(item.id); go("/fridge"); }} />}
    >
      <div ref={heroRef}>
        <Photo alt={item.name} src={item.hero ?? item.image} size="hero" radius="var(--radius-none)" />
      </div>
      <ItemBody
        item={item}
      />
      {sheet ? (
        <EditSheet
          item={item}
          onClose={() => setSheet(false)}
          onSave={(next) => {
            store.save(item.id, next);
            setSheet(false);
            go(`/fridge/item/${item.id}`);
          }}
          onRemove={() => {
            store.remove(item.id);
            go("/fridge");
          }}
        />
      ) : null}
      {store.notice && !state && closedToast !== store.notice ? (
        <div style={{ position: "fixed", right: 0, bottom: 0, left: 0, zIndex: 2, padding: "var(--space-inset-md)" }}>
          <Toast tone={store.noticeTone} title={store.notice} showBody={false} showAction={false} onClose={() => { setClosedToast(store.notice); store.setNotice(null); }} />
        </div>
      ) : null}
    </ScreenFrame>
  );
}

function ItemNav({ onBack, onEdit, close = false }: { onBack: () => void; onEdit?: () => void; close?: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "var(--space-stack-sm) var(--space-inset-md)" }}>
      <IconButton variant="Ghost" size="MD" aria-label={close ? "Close" : "Back"} icon={close ? <CloseIcon /> : <ChevronLeftIcon />} onClick={onBack} />
      {onEdit ? <Button variant="Link" size="LG" label="Edit" onClick={onEdit} /> : null}
    </div>
  );
}

function ItemActions({
  item,
  onShare,
  onPost,
  onUse,
  onUsed,
  onRemove,
}: {
  item: FridgeItem;
  onShare: () => void;
  onPost: () => void;
  onUse: () => void;
  onUsed: () => void;
  onRemove: () => void;
}) {
  const status = freshness(item);
  const label = freshnessLabel(status);
  const past = status === "past";
  const posted = Boolean(item.postId);
  const share = !past && !posted && isShareable(item);
  const restriction = shareRestriction(item);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)", padding: "var(--space-inset-md)", background: "var(--color-background-surface)", borderTop: "var(--border-hairline) solid var(--color-border-subtle)" }}>
        {past ? <Button variant="Secondary" size="LG" label="Remove from fridge" style={{ width: "100%" }} onClick={onRemove} /> : null}
        {posted ? <Button variant="Primary" size="LG" label="View my post" style={{ width: "100%" }} onClick={onPost} /> : null}
        {!past && !posted ? (
          <Button variant={share ? "Secondary" : "Primary"} size="LG" label="I'll use it" style={{ width: "100%" }} onClick={onUse} />
        ) : null}
        {share ? <Button variant="Primary" size="LG" label="Share" style={{ width: "100%" }} onClick={onShare} /> : null}
        {restriction ? <p style={{ margin: 0, color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-xs)" }}>{restriction}</p> : null}
        {past ? null : <Button variant="Link" size="LG" label="I already used it" onClick={onUsed} />}
    </div>
  );
}

function ItemBody({ item }: { item: FridgeItem }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-lg)", padding: "var(--space-inset-lg) var(--space-inset-md)" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)", alignItems: "flex-start" }}>
        <h1 style={{ margin: 0, fontSize: "var(--font-size-heading-lg)", fontWeight: "var(--font-weight-semibold)", color: "var(--color-text-primary)" }}>{item.name}</h1>
        {item.postId ? <Badge tone="Brand" emphasis="Subtle" label="Shared" /> : null}
        {!item.postId && freshnessLabel(freshness(item)) ? <Badge tone="Neutral" emphasis="Subtle" label={freshnessLabel(freshness(item)) ?? ""} /> : null}
      </div>
      <Facts item={item} />
      {freshness(item) === "past" ? null : <RecipeBlock itemId={item.id} />}
    </div>
  );
}

function Facts({ item }: { item: FridgeItem }) {
  const rows = [
    ["Use by", formatDay(expiryOf(item))],
    ["Added", formatDay(item.addedAt)],
    ["State", item.opened ? "Opened" : "Sealed"],
  ];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)" }}>
      <div style={{ border: "var(--border-hairline) solid var(--color-border-subtle)", borderRadius: "var(--radius-card)", background: "var(--color-background-surface)" }}>
        {rows.map(([label, value]) => (
          <div key={label} style={{ display: "flex", justifyContent: "space-between", gap: "var(--space-inline-md)", padding: "var(--space-inset-sm) var(--space-inset-md)", borderBottom: "var(--border-hairline) solid var(--color-border-subtle)" }}>
            <span style={{ color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-sm)" }}>{label}</span>
            <span style={{ color: "var(--color-text-primary)", fontSize: "var(--font-size-body-sm)" }}>{value}</span>
          </div>
        ))}
      </div>
      <p style={{ margin: 0, color: "var(--color-text-tertiary)", fontSize: "var(--font-size-body-xs)" }}>{dateSource(item)}</p>
    </div>
  );
}

function RecipeBlock({ itemId }: { itemId: string }) {
  const { items } = useFridge();
  const recipes = recipesForItem(itemId, items);
  if (recipes.length === 0) return null;
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-md)" }}>
      <h2 style={{ margin: 0, fontSize: "var(--font-size-heading-lg)", fontWeight: "var(--font-weight-semibold)" }}>Ideas for this item</h2>
      <div style={{ display: "flex", gap: "var(--space-inline-md)", overflowX: "auto" }}>
        {recipes.map((recipe) => (
          <Link key={recipe.id} href={`/recipe/${recipe.id}`} style={{ flex: "0 0 var(--size-media-w)", textDecoration: "none", color: "inherit" }}>
            <Card variant="Outlined" showBadge={false} showAction={false} title={recipe.title} supporting={recipe.time} body={recipe.uses} media={<Photo alt={recipe.title} src={recipe.image} size="hero" />} />
          </Link>
        ))}
      </div>
    </section>
  );
}

function ItemMissing({ onBack }: { onBack: () => void }) {
  return (
    <div style={{ minHeight: "100dvh", background: "var(--color-background-canvas)", fontFamily: "var(--font-jakarta), sans-serif" }}>
      <ItemNav onBack={onBack} />
      <div style={{ padding: "var(--space-inset-lg) var(--space-inset-md)" }}>
        <h1 style={{ margin: 0, fontSize: "var(--font-size-heading-lg)", fontWeight: "var(--font-weight-semibold)", color: "var(--color-text-primary)" }}>This item isn&apos;t in your fridge.</h1>
      </div>
    </div>
  );
}

function ItemLoading({ onBack }: { onBack: () => void }) {
  return (
    <div style={{ minHeight: "100dvh", background: "var(--color-background-canvas)", fontFamily: "var(--font-jakarta), sans-serif" }}>
      <ItemNav onBack={onBack} />
      <Photo alt="" size="hero" fallback="Loading" radius="var(--radius-none)" />
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-md)", padding: "var(--space-inset-lg) var(--space-inset-md)" }}>
        <Skeleton shape="Line" />
        <Skeleton shape="Block" />
        <Skeleton shape="Line" />
        <Skeleton shape="Block" />
      </div>
    </div>
  );
}
