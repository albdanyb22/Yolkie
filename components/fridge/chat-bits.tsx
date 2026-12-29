"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { ArrowLeftIcon, CircleXIcon, EllipsisVerticalIcon, SendIcon, ShieldIcon } from "../../lib/icons";
import { fieldChrome, fieldHeight } from "../../lib/field-input";
import type { ChatFlags, ChatMessage, Thread } from "../../lib/fridge/chat";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { Chip } from "../ui/chip";
import { IconButton } from "../ui/icon-button";
import { Photo } from "./bits";

const rowButton = {
  display: "block",
  width: "100%",
  padding: 0,
  border: "none",
  background: "transparent",
  textAlign: "left" as const,
  cursor: "pointer",
  color: "inherit",
  font: "inherit",
};

export function ChatAppBar({
  title,
  image,
  neighbor,
  handoffs,
  showHandoffs,
  showBack = true,
  onBack,
  onMore,
}: {
  title: string;
  image?: string;
  neighbor?: string;
  handoffs?: number;
  showHandoffs?: boolean;
  showBack?: boolean;
  onBack: () => void;
  onMore?: () => void;
}) {
  return (
    <header style={{ position: "relative", display: "flex", alignItems: "center", gap: "var(--space-inline-sm)", padding: "var(--space-inset-sm) var(--space-inset-md)", background: "var(--color-background-surface)", borderBottom: "var(--border-hairline) solid var(--color-border-subtle)" }}>
      {showBack ? <span data-chat-back=""><IconButton variant="Ghost" size="MD" aria-label="Back" icon={<ArrowLeftIcon />} onClick={onBack} /></span> : null}
      {image ? <Photo alt="" src={image} size="list" radius="var(--radius-8)" /> : null}
      <div style={{ flex: 1, minWidth: 0 }}>
        <h1 style={{ margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontSize: "var(--font-size-body-base)", fontWeight: "var(--font-weight-semibold)", color: "var(--color-text-primary)" }}>{title}</h1>
        {neighbor ? (
          <p style={{ margin: 0, display: "flex", alignItems: "center", gap: "var(--space-inline-xs)", color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-xs)" }}>
            <span>{neighbor}</span>
            <span style={{ display: "inline-flex", color: "var(--color-text-brand)" }}><ShieldIcon /></span>
            {showHandoffs ? <span>· {handoffs} handoffs</span> : null}
          </p>
        ) : null}
      </div>
      {onMore ? <IconButton variant="Ghost" size="MD" aria-label="More" icon={<EllipsisVerticalIcon />} onClick={onMore} /> : null}
    </header>
  );
}

export function PickupCard({ thread, flags, onMaps }: { thread: Thread; flags: ChatFlags; onMaps: () => void }) {
  const hidden = flags.address === "hidden";
  const timeOnly = flags.address === "time";
  const action = thread.role === "giver" ? "Change time" : "Open in Maps";
  return (
    <div style={{ padding: "var(--space-inset-md) var(--space-inset-md) 0" }}>
      <Card
        variant="Outlined"
        showBadge={false}
        kicker={hidden ? "Pickup cancelled" : "Pickup"}
        title={thread.window}
        body={timeOnly ? "" : hidden ? "Address hidden" : thread.address}
        showAction={flags.showAction && !timeOnly}
        actionLabel={action}
        actionVariant="Link"
        onAction={thread.role === "receiver" ? onMaps : undefined}
      />
    </div>
  );
}

export function PromptCard({ title, body, action, onAction }: { title: string; body: string; action: string; onAction: () => void }) {
  return <Card variant="Outlined" showBadge={false} title={title} body={body} showAction actionLabel={action} actionVariant="Primary" onAction={onAction} />;
}

export function Transcript({
  messages,
  neighbor,
  onRetry,
  away,
  onAway,
  onJump,
  children,
}: {
  messages: ChatMessage[];
  neighbor: string;
  onRetry: (message: ChatMessage) => void;
  away: boolean;
  onAway: (away: boolean) => void;
  onJump: () => void;
  children?: ReactNode;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const started = useRef(false);
  useEffect(() => {
    started.current = true;
  }, []);
  useEffect(() => {
    if (!away) scroller.current?.scrollTo({ top: scroller.current.scrollHeight });
  }, [messages, away]);
  return (
    <div style={{ position: "relative", flex: 1, minHeight: 0 }}>
      <div
        ref={scroller}
        onScroll={(event) => {
          const el = event.currentTarget;
          onAway(el.scrollHeight - el.scrollTop - el.clientHeight > 48);
        }}
        style={{ height: "100%", overflowY: "auto", display: "flex", flexDirection: "column", gap: "var(--space-stack-md)", padding: "var(--space-inset-md)" }}
      >
        {messages.map((message, index) => (
          <Bubble key={message.id} message={message} neighbor={neighbor} fresh={started.current && index === messages.length - 1} onRetry={() => onRetry(message)} />
        ))}
        {children}
      </div>
      {away ? (
        <div className="ds-pill-in" style={{ position: "absolute", left: 0, right: 0, bottom: "var(--space-inset-md)", display: "flex", justifyContent: "center" }}>
          <Button
            variant="Secondary"
            size="MD"
            label="New message ↓"
            onClick={() => {
              const el = scroller.current;
              if (el) el.scrollTo({ top: el.scrollHeight });
              onJump();
            }}
          />
        </div>
      ) : null}
    </div>
  );
}

function Bubble({ message, neighbor, fresh, onRetry }: { message: ChatMessage; neighbor: string; fresh?: boolean; onRetry: () => void }) {
  if (message.author === "system") {
    return <p style={{ margin: 0, textAlign: "center", color: "var(--color-text-tertiary)", fontSize: "var(--font-size-body-xs)" }}>{message.text}</p>;
  }
  const mine = message.author === "you";
  return (
    <div className={fresh ? "ds-message-in" : undefined} style={{ display: "flex", flexDirection: "column", alignItems: mine ? "flex-end" : "flex-start", gap: "var(--space-stack-xs)", maxWidth: "min(75%, var(--size-dialog-sm))" , alignSelf: mine ? "flex-end" : "flex-start" }}>
      <span style={{ color: "var(--color-text-tertiary)", fontSize: "var(--font-size-caption)" }}>{mine ? "You" : neighbor}</span>
      <p style={{ margin: 0, padding: "var(--space-inset-sm) var(--space-inset-md)", borderRadius: mine ? "var(--radius-16) var(--radius-16) var(--radius-4) var(--radius-16)" : "var(--radius-16) var(--radius-16) var(--radius-16) var(--radius-4)", background: mine ? "var(--color-action-primary)" : "var(--color-background-surface)", color: mine ? "var(--color-text-inverse)" : "var(--color-text-primary)", border: mine ? "none" : "var(--border-hairline) solid var(--color-border-subtle)", fontSize: "var(--font-size-body-base)" }}>{message.text}</p>
      {message.failed ? (
        <button type="button" onClick={onRetry} style={{ ...rowButton, display: "inline-flex", alignItems: "center", gap: "var(--space-inline-xs)", width: "auto", color: "var(--color-status-error-text)", fontSize: "var(--font-size-body-xs)" }}>
          <CircleXIcon size="var(--size-icon-sm)" />
          Not sent. Tap to retry.
        </button>
      ) : message.time ? (
        <span style={{ color: "var(--color-text-tertiary)", fontSize: "var(--font-size-caption)" }}>{message.time}</span>
      ) : null}
    </div>
  );
}

export function QuickRow({ labels, onPick }: { labels: string[]; onPick: (label: string) => void }) {
  return (
    <div style={{ display: "flex", flexShrink: 0, gap: "var(--space-inline-sm)", overflowX: "auto", padding: "var(--space-inset-sm) var(--space-inset-md)", background: "var(--color-background-canvas)" }}>
      {labels.map((label) => (
        <Chip key={label} label={label} onClick={() => onPick(label)} />
      ))}
    </div>
  );
}

export function Composer({
  value,
  onChange,
  onSend,
  blocked,
  inputRef,
}: {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  blocked: boolean;
  inputRef: RefObject<HTMLInputElement | null>;
}) {
  const [focused, setFocused] = useState(false);
  const chrome = fieldChrome(focused ? "Focus" : value ? "Filled" : "Default");
  const canSend = value.trim().length > 0 && !blocked;
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (canSend) onSend();
      }}
      style={{ display: "flex", flexShrink: 0, alignItems: "center", gap: "var(--space-inline-sm)", padding: "var(--space-inset-sm) var(--space-inset-md) calc(var(--space-inset-md) + env(safe-area-inset-bottom))", background: "var(--color-background-canvas)", borderTop: "var(--border-hairline) solid var(--color-border-subtle)" }}
    >
      <input
        ref={inputRef}
        aria-label="Message"
        placeholder="Message"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          flex: 1,
          height: fieldHeight("MD"),
          paddingInline: "var(--space-inset-md)",
          borderRadius: "var(--radius-control)",
          borderStyle: "solid",
          borderWidth: chrome.borderWidth,
          borderColor: chrome.borderColor,
          background: chrome.background,
          boxShadow: chrome.boxShadow,
          color: value ? "var(--color-text-primary)" : "var(--color-text-tertiary)",
          outline: "none",
          font: "inherit",
          fontSize: "var(--font-size-body-base)",
        }}
      />
      <IconButton variant="Primary" size="MD" aria-label="Send message" icon={<SendIcon />} disabled={!canSend} type="submit" />
    </form>
  );
}

export function ClosedNote() {
  return <p style={{ margin: 0, flexShrink: 0, padding: "var(--space-inset-lg)", textAlign: "center", color: "var(--color-text-tertiary)", fontSize: "var(--font-size-body-sm)", background: "var(--color-background-canvas)" }}>This chat is closed.</p>;
}
