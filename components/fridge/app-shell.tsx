"use client";

import { Suspense, useLayoutEffect, useRef, type ReactNode } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { go, goBack, goReplace } from "../../lib/fridge/navigate";
import { isVerified, pointsBalance } from "../../lib/fridge/account";
import { splitThreads } from "../../lib/fridge/chat";
import { isWideLayout, readLayoutMode, useLayoutMode, type LayoutMode } from "../../lib/fridge/layout";
import { useFridge } from "../../lib/fridge/store";
import { BellIcon } from "../../lib/icons";
import { Avatar } from "../ui/avatar";
import { Badge } from "../ui/badge";
import { IconButton } from "../ui/icon-button";
import { MenuItem } from "../ui/menu-item";
import { Tooltip } from "../ui/tooltip";
import { ItemScreen } from "./item-screen";
import { NotificationCenter } from "./notification-center";
import { RadiusPanel } from "./nearby-screen";
import { PostScreen } from "./post-screen";
import { useChrome } from "./chrome";
import "./shell.css";

const APP = ["/fridge", "/nearby", "/chats", "/chat", "/account", "/notifications", "/post", "/share", "/recipe", "/my-post"];

function isAppRoute(path: string): boolean {
  if (path === "/capture/review") return true;
  return APP.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}

function titleFor(path: string): string {
  if (path.startsWith("/fridge") || path.startsWith("/share") || path.startsWith("/my-post")) return "My Fridge";
  if (path.startsWith("/nearby") || path.startsWith("/post")) return "Nearby";
  if (path.startsWith("/chat")) return "Chat";
  if (path.startsWith("/account")) return "Account";
  if (path.startsWith("/recipe")) return "Recipe";
  if (path.startsWith("/capture/review")) return "Review your fridge";
  return "Notifications";
}

export function AppChrome({ children }: { children: ReactNode }) {
  const path = usePathname();
  const mode = useLayoutMode();
  if (!isAppRoute(path)) return children;
  return (
    <Suspense fallback={null}>
      <AppShell mode={mode}>{children}</AppShell>
    </Suspense>
  );
}

function AppShell({ mode, children }: { mode: LayoutMode; children: ReactNode }) {
  const path = usePathname();
  const params = useSearchParams();
  const { actions } = useChrome();
  const panel = usePanel(mode, path, params);
  const account = path.startsWith("/account");

  return (
    <div className="app-shell">
      <a className="skip-link app-chrome" href="#content">Skip to content</a>
      <Sidebar path={path} />
      <header className="app-topbar app-chrome">
        <p style={{ margin: 0, fontSize: "var(--font-size-heading-base)", fontWeight: "var(--font-weight-semibold)", color: "var(--color-text-primary)" }}>{titleFor(path)}</p>
        <span style={{ display: "flex", alignItems: "center", gap: "var(--space-inline-sm)" }}>
          {actions}
          <PanelBell />
        </span>
      </header>
      <div className="app-content">
        <div id="content" className="app-content-inner">
          {account && mode !== "mobile" ? <SettingsLayout path={path}>{children}</SettingsLayout> : children}
        </div>
      </div>
      {panel ? (
        <>
          <button type="button" className="panel-scrim" aria-label="Close panel" onClick={() => goBack()} />
          <SidePanel modal={mode === "tablet"} label={panel.label}>
            {panel.node}
          </SidePanel>
        </>
      ) : null}
    </div>
  );
}

function usePanel(mode: LayoutMode, path: string, params: ReturnType<typeof useSearchParams>) {
  const { threads } = useFridge();
  const item = params.get("item");
  const post = params.get("post");
  const notes = params.get("panel") === "notifications";
  const radius = path === "/nearby" && params.get("panel") === "radius";

  useLayoutEffect(() => {
    const current = readLayoutMode();
    if (current === "mobile") {
      delete document.documentElement.dataset.panel;
      if (path === "/fridge" && item) goReplace(`/fridge/item/${item}`);
      else if (path === "/nearby" && post) goReplace(`/post/${post}`);
      else if (notes) goReplace("/notifications");
      else if (radius) goReplace("/nearby");
      return;
    }
    const itemPage = path.match(/^\/fridge\/item\/([^/]+)$/);
    if (itemPage) {
      goReplace(`/fridge?item=${itemPage[1]}`);
      return;
    }
    const postPage = path.match(/^\/post\/([^/]+)$/);
    if (postPage) {
      goReplace(`/nearby?post=${postPage[1]}`);
      return;
    }
    if (path === "/notifications") {
      goReplace("/fridge?panel=notifications");
      return;
    }
    if (isWideLayout(current) && path === "/chats") {
      const first = splitThreads(threads).active[0];
      if (first) goReplace(`/chat/${first.id}`);
    }
    if (path.startsWith("/capture/review")) return;
    const open = Boolean(item || post || notes || radius);
    if (open) document.documentElement.dataset.panel = current === "tablet" ? "overlay" : "push";
    else delete document.documentElement.dataset.panel;
  }, [mode, path, item, post, notes, radius, threads]);

  if (mode === "mobile" || (!item && !post && !notes && !radius)) return null;
  if (item) return { label: "Item details", node: <ItemScreen id={item} panel /> };
  if (radius) return { label: "Search radius", node: <RadiusPanel /> };
  if (post) return { label: "Post details", node: <PostScreen postId={post} panel /> };
  return { label: "Notifications", node: <NotificationCenter panel /> };
}

function SidePanel({ modal, label, children }: { modal: boolean; label: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    const panel = node;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const timer = window.setTimeout(() => {
      const target = node.querySelector<HTMLElement>("button, a, input, textarea, select");
      target?.focus();
    }, 0);

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        goBack();
        return;
      }
      if (!modal || event.key !== "Tab") return;
      const items = [...panel.querySelectorAll<HTMLElement>("button, a, input, textarea, select")].filter((item) => !item.hasAttribute("disabled"));
      const first = items[0];
      const last = items[items.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("keydown", onKey);
      if (previous?.isConnected) previous.focus();
    };
  }, [modal, label]);

  return (
    <aside ref={ref} className="side-panel" role={modal ? "dialog" : "complementary"} aria-modal={modal || undefined} aria-label={label}>
      {children}
    </aside>
  );
}

function PanelBell() {
  const { unreadNotifications } = useFridge();
  return (
    <span style={{ position: "relative", display: "inline-flex" }}>
      <IconButton
        variant="Ghost"
        size="MD"
        aria-label={unreadNotifications ? "Notifications, unread" : "Notifications"}
        icon={<BellIcon />}
        onClick={() => {
          const url = new URL(window.location.href);
          url.searchParams.set("panel", "notifications");
          url.searchParams.delete("item");
          url.searchParams.delete("post");
          go(`${url.pathname}${url.search}`);
        }}
      />
      {unreadNotifications ? <UnreadDot /> : null}
    </span>
  );
}

function UnreadDot() {
  return (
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
  );
}

const NAV = [
  { href: "/fridge", label: "My Fridge", icon: "fridge" },
  { href: "/nearby", label: "Nearby", icon: "pin" },
  { href: "/chats", label: "Chat", icon: "chat" },
] as const;

function Sidebar({ path }: { path: string }) {
  const { user, points, threads } = useFridge();
  const unread = threads.reduce((sum, thread) => sum + thread.unread, 0);
  const account = path.startsWith("/account");
  return (
    <nav className="app-sidebar app-chrome" aria-label="Primary">
      <span className="brand-logo" style={{ display: "flex", alignItems: "center", padding: "var(--space-inset-sm)" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img alt="Yolky" src="/brand/yolky-logo-clean.svg" style={{ height: "var(--spacing-40)", width: "auto" }} />
      </span>
      {NAV.map((item) => {
        const active = item.href === "/chats" ? path.startsWith("/chat") : path.startsWith(item.href);
        const label = item.href === "/chats" && unread > 0 ? `${item.label}, ${unread} unread` : item.label;
        return (
          <div key={item.href} className="nav-slot" style={{ position: "relative" }}>
            <MenuItem
              navigation
              state={active ? "Selected" : "Default"}
              label={item.label}
              ariaLabel={label}
              ariaCurrent={active ? "page" : undefined}
              icon={<NavIcon name={item.icon} />}
              trailing={item.href === "/chats" && unread > 0 ? <Badge tone="Neutral" emphasis="Subtle" label={String(unread)} /> : undefined}
              onClick={() => go(item.href)}
            />
            <span className="nav-tip"><Tooltip label={item.label} placement="Right" /></span>
          </div>
        );
      })}
      <span style={{ flex: 1 }} />
      <div className="nav-slot" style={{ position: "relative" }}>
        <button
          type="button"
          aria-current={account ? "page" : undefined}
          aria-label={`${user.name}, ${pointsBalance(points)} points`}
          onClick={() => go("/account")}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "var(--space-inline-sm)",
            width: "100%",
            padding: "var(--space-inset-sm)",
            border: "none",
            borderRadius: "var(--radius-control-sm)",
            background: account ? "var(--color-background-accent-subtle)" : "transparent",
            color: "inherit",
            font: "inherit",
            textAlign: "left",
            cursor: "pointer",
          }}
        >
          <Avatar size="SM" initials={user.initials} />
          <span className="account-copy" style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
            <span style={{ fontSize: "var(--font-size-body-xs)", fontWeight: "var(--font-weight-semibold)" }}>{user.name}</span>
            <span style={{ fontSize: "var(--font-size-caption)", color: "var(--color-text-tertiary)" }}>{pointsBalance(points)} points · {isVerified(user) ? "Verified" : "Unverified"}</span>
          </span>
        </button>
        <span className="nav-tip"><Tooltip label="Account" placement="Right" /></span>
      </div>
    </nav>
  );
}

const SETTINGS = [
  { href: "/account", label: "Profile and points", exact: true },
  { href: "/account/address", label: "Pickup address" },
  { href: "/account/notifications", label: "Notifications" },
  { href: "/account/verification", label: "Verification" },
] as const;

function SettingsLayout({ path, children }: { path: string; children: ReactNode }) {
  const { setNotice } = useFridge();
  return (
    <div className="settings-layout">
      <nav className="settings-nav" aria-label="Settings">
        {SETTINGS.map((item) => {
          const active = "exact" in item ? path === item.href : path.startsWith(item.href);
          return (
            <MenuItem
              key={item.href}
              navigation
              state={active ? "Selected" : "Default"}
              label={item.label}
              ariaCurrent={active ? "page" : undefined}
              onClick={() => go(item.href)}
            />
          );
        })}
        <MenuItem navigation label="Sharing rules" onClick={() => setNotice("This isn't designed yet", "Info")} />
        <MenuItem navigation label="Blocked neighbors" onClick={() => setNotice("This isn't designed yet", "Info")} />
        <MenuItem navigation label="Help" onClick={() => setNotice("This isn't designed yet", "Info")} />
        <span style={{ height: "var(--space-inset-md)" }} />
        <MenuItem navigation tone="danger" label="Log out" onClick={() => setNotice("You're in demo mode", "Info")} />
      </nav>
      <div className="settings-content">{children}</div>
    </div>
  );
}

function NavIcon({ name }: { name: (typeof NAV)[number]["icon"] }) {
  const style = { width: "var(--size-icon-sm)", height: "var(--size-icon-sm)" };
  if (name === "fridge") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" style={style}>
        <rect x="6" y="3" width="12" height="18" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M6 11h12M9 7v2M9 15v2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (name === "pin") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" style={style}>
        <path d="M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10Z" fill="none" stroke="currentColor" strokeWidth="2" />
        <circle cx="12" cy="11" r="2" fill="none" stroke="currentColor" strokeWidth="2" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" style={style}>
      <path d="M6 18 4 21V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}
