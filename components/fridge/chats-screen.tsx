"use client";

import { lastPreview, splitThreads } from "../../lib/fridge/chat";
import { go } from "../../lib/fridge/navigate";
import { useFridge } from "../../lib/fridge/store";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Photo } from "./bits";
import { ScreenFrame } from "./screen-frame";
import { TabBar } from "./tab-bar";

export function ChatList({ selected }: { selected?: string }) {
  const { threads } = useFridge();
  const { active, closed } = splitThreads(threads);
  return (
    <div className="chat-list">
      <main style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-lg)", padding: "var(--space-inset-md)" }}>
        <ChatSection title={`Active (${active.length})`} threads={active} selected={selected} />
        <ChatSection title="Closed" threads={closed} selected={selected} />
      </main>
    </div>
  );
}

export function ChatsScreen({ state }: { state?: string }) {
  const { threads } = useFridge();
  const { active, closed } = splitThreads(threads);
  const empty = state === "empty" || threads.length === 0;
  return (
    <ScreenFrame
      header={
        <header data-page-title="" style={{ padding: "var(--space-inset-lg) var(--space-inset-md) var(--space-inset-md)" }}>
          <h1 style={{ margin: 0, fontSize: "var(--font-size-heading-lg)", fontWeight: "var(--font-weight-semibold)", color: "var(--color-text-primary)" }}>Chats</h1>
        </header>
      }
      footer={<TabBar active="/chats" />}
    >
      {empty ? <EmptyChats /> : (
        <main style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-lg)", padding: "0 var(--space-inset-md) var(--space-inset-lg)" }}>
          <ChatSection title={`Active (${active.length})`} threads={active} />
          <ChatSection title="Closed" threads={closed} />
        </main>
      )}
    </ScreenFrame>
  );
}

function ChatSection({ title, threads, selected }: { title: string; threads: ReturnType<typeof splitThreads>["active"]; selected?: string }) {
  if (threads.length === 0) return null;
  return (
    <section style={{ display: "flex", flexDirection: "column" }}>
      <h2 style={{ margin: 0, fontSize: "var(--font-size-body-xs)", fontWeight: "var(--font-weight-semibold)", color: "var(--color-text-primary)" }}>{title}</h2>
      {threads.map((thread) => <ChatRow key={thread.id} thread={thread} selected={selected === thread.id} />)}
    </section>
  );
}

function ChatRow({ thread, selected = false }: { thread: ReturnType<typeof splitThreads>["active"][number]; selected?: boolean }) {
  return (
    <button
      type="button"
      aria-current={selected ? "true" : undefined}
      onClick={() => go(`/chat/${thread.id}`)}
      style={{ display: "flex", alignItems: "center", gap: "var(--space-inline-md)", width: "100%", padding: "var(--space-inset-sm)", border: "none", borderBottom: "var(--border-hairline) solid var(--color-border-subtle)", borderRadius: "var(--radius-control-sm)", background: selected ? "var(--color-background-accent-subtle)" : "transparent", textAlign: "left", cursor: "pointer", color: "inherit", font: "inherit" }}
    >
      <Photo alt="" src={thread.image} size="row" radius="var(--radius-8)" />
      <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: "var(--space-stack-xs)" }}>
        <span style={{ display: "flex", justifyContent: "space-between", gap: "var(--space-inline-sm)" }}>
          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontSize: "var(--font-size-body-base)", fontWeight: "var(--font-weight-semibold)", color: "var(--color-text-primary)" }}>{thread.item}</span>
          <span style={{ flexShrink: 0, color: "var(--color-text-tertiary)", fontSize: "var(--font-size-caption)" }}>{thread.listTime}</span>
        </span>
        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-xs)" }}>{thread.listDetail}</span>
        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: "var(--color-text-brand)", fontSize: "var(--font-size-body-sm)" }}>{lastPreview(thread)}</span>
      </span>
      {thread.unread > 0 ? <Badge tone="Neutral" emphasis="Subtle" label={String(thread.unread)} /> : null}
    </button>
  );
}

function EmptyChats() {
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "var(--space-stack-lg)", padding: "var(--space-inset-lg)", textAlign: "center" }}>
      {/* Decorative mascot; the heading names the empty state. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img alt="" src="/brand/yolky-sad.png" width={1254} height={1254} style={{ width: "var(--spacing-128)", height: "auto" }} />
      <div>
        <h2 style={{ margin: 0, fontSize: "var(--font-size-heading-lg)", fontWeight: "var(--font-weight-semibold)", color: "var(--color-text-primary)" }}>No chats yet</h2>
        <p style={{ margin: "var(--space-stack-sm) 0 0", color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-sm)" }}>When you accept a request, or a neighbor accepts yours, the pickup chat shows up here.</p>
      </div>
      <Button variant="Primary" size="SM" label="Browse Nearby" onClick={() => go("/nearby")} />
    </div>
  );
}
