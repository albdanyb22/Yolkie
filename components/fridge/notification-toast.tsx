"use client";

import { usePathname } from "next/navigation";
import { go } from "../../lib/fridge/navigate";
import { destinationFor } from "../../lib/fridge/notifications";
import { useFridge } from "../../lib/fridge/store";
import { Toast } from "../ui/toast";

export function NotificationToastHost() {
  const { notificationNotice, dismissNotificationNotice, showNotificationNotice, items, threads } = useFridge();
  const path = usePathname();
  if (!notificationNotice || path === "/notifications") return null;

  function view() {
    const href = notificationNotice?.href;
    if (!href || !notificationNotice) return;
    const target = destinationFor({ href, postId: notificationNotice.postId, chatId: notificationNotice.chatId }, items, threads);
    dismissNotificationNotice();
    if (target.missing) {
      showNotificationNotice({ title: "This is no longer available." });
      go(target.href);
      return;
    }
    go(target.href);
  }

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        position: "fixed",
        top: 0,
        right: 0,
        left: 0,
        zIndex: 30,
        display: "flex",
        justifyContent: "center",
        padding: "var(--space-inset-md)",
        paddingTop: "calc(var(--space-inset-md) + env(safe-area-inset-top))",
        pointerEvents: "none",
      }}
    >
      <div style={{ pointerEvents: "auto" }}>
        <Toast
          tone="Info"
          title={notificationNotice.title}
          showBody={false}
          showAction={Boolean(notificationNotice.href)}
          actionLabel="View"
          onAction={view}
          onClose={dismissNotificationNotice}
        />
      </div>
    </div>
  );
}
