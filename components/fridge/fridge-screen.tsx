"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { go } from "../../lib/fridge/navigate";
import { captureToast } from "../../lib/fridge/capture";
import { PICKUP } from "../../lib/fridge/catalog";
import { recipeCards, recipesForItem } from "../../lib/fridge/recipes";
import { attentionAction, formatDay, freshness, freshnessLabel, expiryOf, type FridgeItem } from "../../lib/fridge/logic";
import { applyChatSharing } from "../../lib/fridge/chat";
import { postedGiving, requestRow, sharingLabel, visibleSharing } from "../../lib/fridge/sharing";
import { useLayoutMode } from "../../lib/fridge/layout";
import { useFridge } from "../../lib/fridge/store";
import { useChrome } from "./chrome";
import { groupFridge } from "../../lib/fridge/view";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { IconButton } from "../ui/icon-button";
import { ListItem } from "../ui/list-item";
import { MenuItem } from "../ui/menu-item";
import { MoreIcon, PlusIcon, TrashIcon } from "../../lib/icons";
import { Skeleton } from "../ui/skeleton";
import { Tab } from "../ui/tab";
import { Toast } from "../ui/toast";
import { AddPhotoSheet } from "./capture-camera";
import { CategoryLabel, Heading, Photo } from "./bits";
import { FridgeCard, freshnessTone } from "./fridge-cards";
import { SharingView } from "./sharing-view";
import { NotificationBell } from "./notification-center";
import { ScreenFrame } from "./screen-frame";
import { SnapModal } from "./snap-modal";
import { TabBar } from "./tab-bar";

export function FridgeScreen({ state, tab }: { state?: string; tab?: string }) {
  const { items, remove, notice, noticeTone, removedSharing, removeSharing, setNotice, requests, cancelled, threads } = useFridge();
  const sharingRows = applyChatSharing(visibleSharing(removedSharing, requests.map(requestRow), cancelled, postedGiving(items)), threads);
  const view = groupFridge(items, state);
  const [pastOpen, setPastOpen] = useState(false);
  const [addPhoto, setAddPhoto] = useState(false);
  const [closedToast, setClosedToast] = useState<string | null>(null);
  const sharing = tab === "sharing";
  const mode = useLayoutMode();
  const desk = mode !== "mobile";
  const { setActions } = useChrome();

  useEffect(() => {
    if (!desk) return;
    setActions(<Button variant="Secondary" size="SM" label="Snap fridge" leadingIcon leadingIconSwap={<PlusIcon />} onClick={() => setAddPhoto(true)} />);
    return () => setActions(null);
  }, [desk, setActions]);

  return (
    <>
    <ScreenFrame
      scrollKey={sharing ? "fridge-sharing" : "fridge"}
      header={
        <>
          <header data-page-title="" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "var(--space-inset-lg) var(--space-inset-md) var(--space-inset-md)" }}>
            <h1 style={{ margin: 0, fontSize: "var(--font-size-heading-lg)", fontWeight: "var(--font-weight-semibold)", color: "var(--color-text-primary)" }}>My Fridge</h1>
            <span style={{ display: "flex", alignItems: "center", gap: "var(--space-inline-sm)" }}>
              <NotificationBell />
              <Button variant="Secondary" size="SM" label="Snap fridge" leadingIcon leadingIconSwap={<PlusIcon />} onClick={() => setAddPhoto(true)} />
            </span>
          </header>
          <div role="tablist" aria-label="Fridge" className="fridge-tabs" style={{ display: "flex", gap: "var(--space-inline-sm)", padding: "0 var(--space-inset-md)" }}>
            <Tab label="In my fridge" selected={sharing ? "False" : "True"} onClick={() => go(state ? `/fridge?state=${state}` : "/fridge")} />
            <Tab label={sharingLabel(sharingRows.count)} selected={sharing ? "True" : "False"} onClick={() => go("/fridge?tab=sharing")} />
          </div>
        </>
      }
      footer={<TabBar active="/fridge" />}
    >
      <div className="fridge-pane" style={{ viewTransitionName: "fridge-pane" }}>
      {sharing ? <SharingView removed={removedSharing} onRemove={removeSharing} /> : view.empty ? <EmptyFridge onSnap={() => setAddPhoto(true)} /> : <FridgeBody view={view} desk={desk} pastOpen={view.pastOpen || pastOpen} onTogglePast={() => setPastOpen((open) => !open)} onOpen={(id) => go(desk ? `/fridge?item=${id}` : `/fridge/item/${id}`)} onRemove={remove} />}
      </div>
    </ScreenFrame>
      <FridgeToast
        title={view.toast === "added" ? captureToast(6, 1) ?? "" : view.toast === "used" ? "Done. We took it out of your fridge." : notice ?? ""}
        tone={view.toast === "added" ? "Success" : view.toast === "used" ? "Info" : noticeTone}
        open={Boolean(view.toast || (!state && notice))}
        closed={closedToast}
        onClose={(title) => {
          setClosedToast(title);
          setNotice(null);
        }}
      />
      {addPhoto && desk ? <SnapModal onClose={() => setAddPhoto(false)} /> : null}
      {addPhoto && !desk ? (
        <AddPhotoSheet
          onClose={() => setAddPhoto(false)}
          onGallery={() => go("/capture?state=gallery")}
          onCamera={() => go("/capture")}
        />
      ) : null}
    </>
  );
}

function FridgeToast({
  title,
  tone,
  open,
  closed,
  onClose,
}: {
  title: string;
  tone: "Info" | "Success" | "Warning" | "Error";
  open: boolean;
  closed: string | null;
  onClose: (title: string) => void;
}) {
  if (!open || !title || closed === title) return null;
  return (
    <div style={{ position: "fixed", right: 0, bottom: "calc(var(--spacing-80) + env(safe-area-inset-bottom))", left: 0, zIndex: 2, padding: "var(--space-inset-md)" }}>
      <Toast tone={tone} title={title} showBody={false} showAction={false} showClose onClose={() => onClose(title)} />
    </div>
  );
}

function EmptyFridge({ onSnap }: { onSnap: () => void }) {
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "var(--space-stack-lg)", padding: "var(--space-inset-lg)", textAlign: "center" }}>
      {/* Decorative mascot; the heading names the empty state. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img alt="" src="/brand/yolky-sad.png" width={1254} height={1254} style={{ width: "var(--spacing-128)", height: "auto" }} />
      <div>
        <h2 style={{ margin: 0, fontSize: "var(--font-size-heading-lg)", fontWeight: "var(--font-weight-semibold)", color: "var(--color-text-primary)" }}>Your fridge is empty</h2>
        <p style={{ margin: "var(--space-stack-sm) 0 0", color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-sm)" }}>After you shop, snap a photo and we&apos;ll sort it for you.</p>
      </div>
      <Button variant="Primary" size="SM" label="Snap fridge" onClick={onSnap} />
    </div>
  );
}

function FridgeBody({
  view,
  desk,
  pastOpen,
  onTogglePast,
  onOpen,
  onRemove,
}: {
  view: ReturnType<typeof groupFridge>;
  desk: boolean;
  pastOpen: boolean;
  onTogglePast: () => void;
  onOpen: (id: string) => void;
  onRemove: (id: string) => void;
}) {
  const single = !(view.loading || view.attention.length > 0);
  return (
    <main className="fridge-layout" data-single={single ? "true" : undefined} style={{ flex: 1, padding: "var(--space-stack-sm) var(--space-inset-md) var(--space-inset-lg)", background: "var(--color-background-canvas)" }}>
      {view.pickup ? (
        <div className="fridge-pickup">
          <Card
            variant="Outlined"
            showBadge={false}
            kicker={PICKUP.kicker}
            title={PICKUP.title}
            body={PICKUP.body}
            actionLabel="Open chat"
            actionVariant="Link"
            onAction={() => go(`/chat/${PICKUP.threadId}`)}
          />
        </div>
      ) : null}
      {view.calm || view.loading || view.attention.length > 0 ? (
        <div className="fridge-attention" style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-md)" }}>
          {view.calm ? <p style={{ margin: 0, color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-sm)" }}>Nothing needs attention today.</p> : null}
          {view.loading || view.attention.length > 0 ? <Attention view={view} desk={desk} onOpen={onOpen} onRemove={onRemove} /> : null}
        </div>
      ) : null}
      {view.showRecipes ? <Recipes /> : null}
      <section className="fridge-inventory" style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-md)" }}>
        <Heading>In your fridge</Heading>
        {view.groups.map((group) => (
          <div key={group.category} style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)" }}>
            <CategoryLabel>{group.category}</CategoryLabel>
            {desk ? (
              <div className="fridge-card-grid">
                {group.items.map((item) => <FridgeCard key={item.id} item={item} onOpen={onOpen} status={false} />)}
              </div>
            ) : null}
            {desk ? null : group.items.map((item) => (
              <Link key={item.id} href={desk ? `/fridge?item=${item.id}` : `/fridge/item/${item.id}`} style={{ textDecoration: "none", color: "inherit" }}>
                <span style={{ display: "flex", alignItems: "center", gap: "var(--space-inline-md)" }}>
                  <Photo alt="" src={item.image} size="list" />
                  <span style={{ flex: 1 }}>
                    <ListItem lines="One" title={item.name} showAvatar={false} showMeta={false} showChevron={false} />
                  </span>
                </span>
              </Link>
            ))}
          </div>
        ))}
        {view.past.length > 0 ? <PastDate items={view.past} desk={desk} open={pastOpen} onToggle={onTogglePast} onOpen={onOpen} onRemove={onRemove} /> : null}
      </section>
    </main>
  );
}

function Attention({ view, desk, onOpen, onRemove }: { view: ReturnType<typeof groupFridge>; desk: boolean; onOpen: (id: string) => void; onRemove: (id: string) => void }) {
  const { items } = useFridge();
  const [menuId, setMenuId] = useState<string | null>(null);
  const [leaving, setLeaving] = useState<string | null>(null);
  function startUsing(id: string) {
    setMenuId(null);
    const recipe = recipesForItem(id, items)[0];
    if (recipe) {
      go(`/recipe/${recipe.id}`);
      return;
    }
    onRemove(id);
    go("/fridge?state=used");
  }
  function used(id: string) {
    setMenuId(null);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onRemove(id);
      go("/fridge?state=used");
      return;
    }
    setLeaving(id);
  }
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "var(--space-inline-sm)" }}>
        <Heading>Needs attention</Heading>
        <Badge tone="Neutral" emphasis="Subtle" label={String(view.attention.length)} />
      </div>
      <div className={desk ? "fridge-card-grid" : undefined} style={desk ? undefined : { display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)" }}>
      {view.loading
        ? [0, 1, 2].map((row) => <LoadingRow key={row} />)
        : view.attention.map((item) => (
            <div
              key={item.id}
              className={leaving === item.id ? "ds-collapse" : undefined}
              onAnimationEnd={() => {
                if (leaving !== item.id) return;
                onRemove(item.id);
                go("/fridge?state=used");
              }}
            >
              <div style={desk ? { height: "100%", display: "flex", flexDirection: "column" } : undefined}>
                {desk ? (
                  <FridgeCard
                    item={item}
                    onOpen={onOpen}
                    tag={item.postId ? <Badge tone="Brand" emphasis="Subtle" label="Shared" /> : undefined}
                    actions={
                      item.postId ? undefined : (
                        <>
                          <Button variant="Secondary" size="SM" label="I used it" onClick={() => used(item.id)} style={{ flex: "1 1 0" }} />
                          {attentionAction(item) === "share" ? (
                            <Button variant="Primary" size="SM" label="Share" onClick={() => go(`/share/${item.id}`)} style={{ flex: "1 1 0" }} />
                          ) : (
                            <Button variant="Primary" size="SM" label="Use" onClick={() => startUsing(item.id)} style={{ flex: "1 1 0" }} />
                          )}
                        </>
                      )
                    }
                  />
                ) : (
                  <AttentionRow
                    item={item}
                    menuOpen={menuId === item.id}
                    onOpen={onOpen}
                    onToggleMenu={() => setMenuId((current) => (current === item.id ? null : item.id))}
                    onUsed={() => used(item.id)}
                    onUse={() => startUsing(item.id)}
                    onShare={() => go(`/share/${item.id}`)}
                  />
                )}
              </div>
            </div>
          ))}
      </div>
    </section>
  );
}

function LoadingRow() {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "var(--space-inline-md)",
        padding: "var(--space-inset-sm)",
        border: "var(--border-hairline) solid var(--color-border-subtle)",
        borderRadius: "var(--radius-card)",
        background: "var(--color-background-surface)",
      }}
    >
      <Photo alt="" size="row" fallback="Loading" />
      <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)" }}>
        <Skeleton shape="Line" />
        <Skeleton shape="Line" />
      </span>
      <Skeleton shape="Block" />
    </div>
  );
}

function AttentionRow({
  item,
  menuOpen,
  onOpen,
  onToggleMenu,
  onUsed,
  onUse,
  onShare,
}: {
  item: FridgeItem;
  menuOpen: boolean;
  onOpen: (id: string) => void;
  onToggleMenu: () => void;
  onUsed: () => void;
  onUse: () => void;
  onShare: () => void;
}) {
  return (
    <ItemCard
      item={item}
      onOpen={onOpen}
      action={
        item.postId ? (
          <Badge tone="Brand" emphasis="Subtle" label="Shared" />
        ) : (
          <ItemMenu open={menuOpen} onToggle={onToggleMenu} onUsed={onUsed} onUse={onUse} onShare={onShare} canShare={attentionAction(item) === "share"} />
        )
      }
    />
  );
}

function ItemCard({ item, onOpen, action }: { item: FridgeItem; onOpen: (id: string) => void; action: ReactNode }) {
  const label = freshnessLabel(freshness(item));
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "var(--space-inline-md)",
        padding: "var(--space-inset-sm)",
        border: "var(--border-hairline) solid var(--color-border-subtle)",
        borderRadius: "var(--radius-card)",
        background: "var(--color-background-surface)",
      }}
    >
      <button type="button" onClick={() => onOpen(item.id)} style={{ flex: 1, display: "flex", alignItems: "center", gap: "var(--space-inline-md)", padding: 0, border: "none", background: "transparent", textAlign: "left", cursor: "pointer", color: "inherit" }}>
        <Photo alt="" src={item.image} size="row" />
        <span style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-xs)" }}>
          <span style={{ fontSize: "var(--font-size-body-sm)", fontWeight: "var(--font-weight-semibold)", color: "var(--color-text-primary)" }}>{item.name}</span>
          <span style={{ display: "flex", alignItems: "center", gap: "var(--space-inline-sm)" }}>
            {label ? <Badge tone={freshnessTone(label)} emphasis="Subtle" label={label} /> : null}
            <span style={{ color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-xs)" }}>{formatDay(expiryOf(item))}</span>
          </span>
        </span>
      </button>
      {action}
    </div>
  );
}

function ItemMenu({ open, onToggle, onUsed, onUse, onShare, canShare }: { open: boolean; onToggle: () => void; onUsed: () => void; onUse: () => void; onShare: () => void; canShare: boolean }) {
  return (
    <div style={{ position: "relative", zIndex: open ? 2 : undefined }}>
      <IconButton variant="Link" size="SM" aria-label="More" aria-haspopup="menu" aria-expanded={open} icon={<MoreIcon />} onClick={onToggle} />
      {open ? (
        <>
          <button type="button" aria-label="Close" onClick={onToggle} style={{ position: "fixed", inset: 0, zIndex: 1, padding: 0, border: "none", background: "transparent" }} />
          <div
            role="menu"
            style={{
              position: "absolute",
              top: "100%",
              right: 0,
              zIndex: 2,
              display: "flex",
              flexDirection: "column",
              width: "max-content",
              padding: "var(--space-inset-sm)",
              borderRadius: "var(--radius-control)",
              background: "var(--color-background-surface)",
              boxShadow: "var(--elevation-3)",
            }}
          >
            <MenuItem label="I used it" onClick={onUsed} />
            {canShare ? <MenuItem label="Share" onClick={onShare} /> : <MenuItem label="Use" onClick={onUse} />}
          </div>
        </>
      ) : null}
    </div>
  );
}

function Recipes() {
  const { items } = useFridge();
  const recipes = recipeCards(items);
  if (recipes.length === 0) return null;
  return (
    <section className="fridge-recipes" style={{ display: "flex", flexDirection: "column" }}>
      <Heading>Ideas for what&apos;s expiring</Heading>
      <div className="recipe-row" style={{ display: "flex", overflowX: "auto" }}>
        {recipes.map((recipe) => (
          <Link key={recipe.id} href={`/recipe/${recipe.id}`} style={{ flex: "0 0 var(--size-media-w)", textDecoration: "none", color: "inherit" }}>
            <Card variant="Outlined" showBadge={false} showAction={false} title={recipe.title} supporting={recipe.time} body={recipe.uses} media={<Photo alt={recipe.title} src={recipe.image} size="hero" />} />
          </Link>
        ))}
      </div>
    </section>
  );
}

function PastDate({
  items,
  desk,
  open,
  onToggle,
  onOpen,
  onRemove,
}: {
  items: FridgeItem[];
  desk: boolean;
  open: boolean;
  onToggle: () => void;
  onOpen: (id: string) => void;
  onRemove: (id: string) => void;
}) {
  const [leaving, setLeaving] = useState<string | null>(null);
  function remove(id: string) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onRemove(id);
      return;
    }
    setLeaving(id);
  }
  return (
    <div>
      <button type="button" onClick={onToggle} style={{ display: "block", width: "100%", padding: 0, border: "none", background: "transparent", textAlign: "left", cursor: "pointer" }}>
        <ListItem lines="One" title={`Past date (${items.length})`} showAvatar={false} showMeta={false} showChevron />
      </button>
      {open ? (
        <div className={desk ? "fridge-card-grid" : undefined} style={desk ? undefined : { display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)" }}>
          {items.map((item) => (
            <div
              key={item.id}
              className={leaving === item.id ? "ds-collapse" : undefined}
              onAnimationEnd={() => {
                if (leaving === item.id) onRemove(item.id);
              }}
            >
              <div style={desk ? { height: "100%", display: "flex", flexDirection: "column" } : undefined}>
                {desk ? (
                  <FridgeCard
                    item={item}
                    onOpen={onOpen}
                    actions={<Button variant="Secondary" size="SM" label="Remove" aria-label={`Remove ${item.name}`} onClick={() => remove(item.id)} style={{ flex: "1 1 0" }} />}
                  />
                ) : (
                <ItemCard
                  item={item}
                  onOpen={onOpen}
                  action={
                    <IconButton
                      variant="Link"
                      size="SM"
                      aria-label={`Remove ${item.name}`}
                      icon={<TrashIcon />}
                      onClick={() => remove(item.id)}
                      style={{ color: "var(--color-icon-error)" }}
                    />
                  }
                />
                )}
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
