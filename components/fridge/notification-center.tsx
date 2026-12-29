"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { go, goBack } from "../../lib/fridge/navigate";
import {
  destinationFor,
  notificationSections,
  rowAnnouncement,
  timeLabel,
  type NotificationRow,
  type NotificationType,
} from "../../lib/fridge/notifications";
import { useFridge } from "../../lib/fridge/store";
import { ArrowLeftIcon, BellIcon, CheckIcon, CloseIcon, HeartIcon, MoreIcon, SendIcon, TagIcon } from "../../lib/icons";
import { Banner } from "../ui/banner";
import { Button } from "../ui/button";
import { EmptyState } from "../ui/empty-state";
import { IconButton } from "../ui/icon-button";
import { ListItem } from "../ui/list-item";
import { AccountSection } from "./account-bits";
import { NotificationDemo } from "./notification-demo";
import { ScreenFrame } from "./screen-frame";

const rowButton: CSSProperties = {
  display: "block",
  width: "100%",
  padding: 0,
  border: "none",
  background: "transparent",
  color: "inherit",
  font: "inherit",
  textAlign: "left",
  cursor: "pointer",
};

const ICONS: Record<NotificationType, (props: { size?: string }) => ReactNode> = {
  digest: BellIcon,
  supermarket: TagIcon,
  "request-received": SendIcon,
  "request-accepted": CheckIcon,
  "new-post": HeartIcon,
  "new-post-group": HeartIcon,
  "confirm-pickup": CheckIcon,
  "handoff-confirmed": CheckIcon,
  "post-taken": CloseIcon,
};

export function NotificationBell() {
  const { unreadNotifications } = useFridge();
  return (
    <span style={{ position: "relative", display: "inline-flex" }}>
      <IconButton
        variant="Ghost"
        size="MD"
        aria-label={unreadNotifications ? "Notifications, unread" : "Notifications"}
        icon={<BellIcon />}
        onClick={() => go("/notifications")}
      />
      {unreadNotifications ? (
        <span
          aria-hidden="true"
          style={{
            position: "absolute",
            top: "var(--space-stack-xs)",
            right: "var(--space-stack-xs)",
            width: "var(--size-dot-sm)",
            height: "var(--size-dot-sm)",
            borderRadius: "var(--radius-pill)",
            background: "var(--color-text-brand)",
          }}
        />
      ) : null}
    </span>
  );
}

export function NotificationCenter({ state, demo, panel = false }: { state?: string; demo?: boolean; panel?: boolean }) {
  const store = useFridge();
  const markRef = useRef(store.markNotificationsRead);
  markRef.current = store.markNotificationsRead;
  const [previewOff, setPreviewOff] = useState(state === "notifications-off");
  const [showDemo, setShowDemo] = useState(Boolean(demo));
  const sections = notificationSections(store.notifications, state);
  const showOff = !store.settings.notificationsOn || previewOff;

  useEffect(() => {
    return () => {
      const markIfLeft = () => {
        const url = new URL(window.location.href);
        const open = url.pathname === "/notifications" || url.searchParams.get("panel") === "notifications";
        if (!open) markRef.current();
      };
      markIfLeft();
      window.setTimeout(markIfLeft, 0);
    };
  }, []);

  function open(row: NotificationRow) {
    const target = destinationFor(row, store.items, store.threads);
    if (target.missing) {
      store.showNotificationNotice({ title: "This is no longer available." });
      go(target.href);
      return;
    }
    go(target.href);
  }

  return (
    <>
      <ScreenFrame
        header={
          panel ? (
            <header style={{ display: "flex", alignItems: "center", gap: "var(--space-inline-sm)", padding: "var(--space-inset-md)" }}>
              <h1 style={{ margin: 0, flex: 1, fontSize: "var(--font-size-heading-sm)", fontWeight: "var(--font-weight-semibold)" }}>Notifications</h1>
              <Button variant="Link" size="SM" label="Settings" onClick={() => go("/account/notifications")} />
              <IconButton variant="Ghost" size="MD" aria-label="Close" icon={<CloseIcon />} onClick={() => goBack()} />
            </header>
          ) : (
          <header style={{ display: "flex", alignItems: "center", gap: "var(--space-stack-xs)", padding: "var(--space-inset-lg) var(--space-inset-md) var(--space-inset-sm) var(--space-stack-xs)" }}>
            <IconButton variant="Ghost" size="MD" aria-label="Back" icon={<ArrowLeftIcon />} onClick={() => goBack()} />
            <h1 style={{ margin: 0, flex: 1, fontSize: "var(--font-size-heading-sm)", fontWeight: "var(--font-weight-semibold)" }}>Notifications</h1>
            <IconButton variant="Ghost" size="MD" aria-label="Notification settings" icon={<MoreIcon size="var(--size-icon-md)" />} onClick={() => go("/account/notifications")} />
          </header>
          )
        }
      >
        <main style={{ display: "flex", flexDirection: "column", minHeight: "100%" }}>
          {showOff ? (
            <Banner
              tone="Info"
              showClose={false}
              message="Notifications are off on this device."
              actionLabel="Turn on"
              actionVariant="Link"
              onAction={() => {
                store.patchSettings({ notificationsOn: true });
                setPreviewOff(false);
              }}
            />
          ) : null}
          {sections.length === 0 ? (
            <div style={{ flex: 1, display: "flex", alignItems: "center" }}>
              <EmptyState reason="First use" showAction={false} title="You're all caught up" body="We'll let you know when something needs you." />
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-lg)", padding: "var(--space-inset-sm) var(--space-inset-md) var(--space-inset-lg)" }}>
              {sections.map((section) => (
                <AccountSection key={section.label} title={section.label}>
                  <div role="list" style={{ display: "flex", flexDirection: "column", width: "100%" }}>
                    {section.rows.map((row) => (
                      <NotificationRowButton key={row.id} row={row} onOpen={() => open(row)} />
                    ))}
                  </div>
                </AccountSection>
              ))}
            </div>
          )}
        </main>
      </ScreenFrame>
      {showDemo ? <NotificationDemo onClose={() => setShowDemo(false)} /> : null}
    </>
  );
}

function NotificationRowButton({ row, onOpen }: { row: NotificationRow; onOpen: () => void }) {
  const time = timeLabel(row.at);
  const Icon = ICONS[row.type];
  return (
    <button type="button" role="listitem" aria-label={rowAnnouncement(row, time)} onClick={onOpen} style={rowButton}>
      <span aria-hidden="true" style={{ display: "flex", alignItems: "center", gap: "var(--space-inline-sm)" }}>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: "var(--spacing-40)",
            height: "var(--spacing-40)",
            flexShrink: 0,
            borderRadius: "var(--radius-pill)",
            background: "var(--color-background-muted)",
            color: "var(--color-icon-primary)",
          }}
        >
          <Icon size="var(--size-icon-md)" />
        </span>
        <span style={{ flex: 1, minWidth: 0 }}>
          <ListItem
            lines="Two"
            title={row.title}
            supporting={row.supporting}
            meta={time}
            showAvatar={false}
            showChevron={false}
            showDot={!row.read}
            titleWeight={row.read ? "regular" : "semibold"}
            truncate
          />
        </span>
      </span>
    </button>
  );
}
