"use client";

import Link from "next/link";

const TABS = [
  { href: "/fridge", label: "My Fridge", icon: "fridge" },
  { href: "/nearby", label: "Nearby", icon: "pin" },
  { href: "/chats", label: "Chat", icon: "chat" },
  { href: "/account", label: "Account", icon: "user" },
] as const;

export function TabBar({ active = "/fridge" }: { active?: string }) {
  return (
    <nav
      data-tab-bar=""
      aria-label="Primary"
      style={{
        viewTransitionName: "tab-bar",
        position: "sticky",
        bottom: 0,
        display: "flex",
        flexDirection: "column",
        background: "var(--color-background-surface)",
        borderTop: "var(--border-hairline) solid var(--color-border-subtle)",
        padding: "var(--spacing-4) var(--space-inset-lg)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", width: "100%" }}>
        {TABS.map((tab) => {
          const selected = tab.href === "/fridge" ? active.startsWith("/fridge") : active === tab.href;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={selected ? "page" : undefined}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                width: "max-content",
                gap: "var(--space-stack-xs)",
                padding: "var(--space-inset-xs)",
                color: selected ? "var(--color-text-brand)" : "var(--color-icon-muted)",
                fontSize: "var(--font-size-body-xs)",
                fontWeight: selected ? "var(--font-weight-semibold)" : "var(--font-weight-regular)",
                whiteSpace: "nowrap",
                textDecoration: "none",
              }}
            >
              <TabIcon name={tab.icon} filled={selected} />
              <span style={{ width: "max-content" }}>{tab.label}</span>
            </Link>
          );
        })}
      </div>
      <span
        aria-hidden="true"
        style={{
          alignSelf: "center",
          width: "var(--spacing-128)",
          height: "var(--spacing-4)",
          marginTop: "var(--space-stack-xs)",
          borderRadius: "var(--radius-pill)",
          background: "var(--color-background-brand)",
        }}
      />
    </nav>
  );
}

function TabIcon({ name, filled }: { name: (typeof TABS)[number]["icon"]; filled: boolean }) {
  const common = { width: "var(--size-icon-xl)", height: "var(--size-icon-xl)" } as const;
  const stroke = "currentColor";
  const fill = filled ? "currentColor" : "none";
  const cutout = "var(--color-background-surface)";
  if (name === "fridge") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" style={common}>
        <rect x="6" y="3" width="12" height="18" rx="2" fill={fill} stroke={stroke} strokeWidth="2" />
        <path d="M6 11h12M9 7v2M9 15v2" fill="none" stroke={filled ? cutout : stroke} strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (name === "pin") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" style={common}>
        <path d="M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10Z" fill={fill} stroke={stroke} strokeWidth="2" />
        <circle cx="12" cy="11" r="2" fill={filled ? cutout : "none"} stroke={filled ? cutout : stroke} strokeWidth="2" />
      </svg>
    );
  }
  if (name === "chat") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" style={common}>
        <path d="M6 18 4 21V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6Z" fill={fill} stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" style={common}>
      <circle cx="12" cy="8" r="3" fill={fill} stroke={stroke} strokeWidth="2" />
      <path d="M5 19a7 7 0 0 1 14 0" fill={fill} stroke={stroke} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
