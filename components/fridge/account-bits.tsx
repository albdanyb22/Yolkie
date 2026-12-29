"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { go } from "../../lib/fridge/navigate";
import { ArrowLeftIcon } from "../../lib/icons";
import { useFridge } from "../../lib/fridge/store";
import { Button } from "../ui/button";
import { IconButton } from "../ui/icon-button";
import { ListItem } from "../ui/list-item";
import { Toast } from "../ui/toast";
import { ScreenFrame } from "./screen-frame";
import { TabBar } from "./tab-bar";

export const NOT_DESIGNED = "This isn't designed yet";

const rowControl: CSSProperties = {
  display: "block",
  width: "100%",
  padding: 0,
  border: "none",
  background: "transparent",
  color: "inherit",
  font: "inherit",
  textAlign: "left",
  textDecoration: "none",
  cursor: "pointer",
};

export const surfaceCard: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-start",
  gap: "var(--space-stack-xs)",
  width: "100%",
  padding: "var(--space-inset-md)",
  borderRadius: "var(--radius-control)",
  border: "var(--border-hairline) solid var(--color-border-subtle)",
  background: "var(--color-background-surface)",
};

const eyebrow: CSSProperties = {
  margin: 0,
  color: "var(--color-text-tertiary)",
  fontSize: "var(--font-size-overline)",
  fontWeight: "var(--font-weight-semibold)",
  textTransform: "uppercase",
};

export function AccountFrame({ header, children, tab = false, footer }: { header?: ReactNode; children: ReactNode; tab?: boolean; footer?: ReactNode }) {
  return (
    <>
      <ScreenFrame header={header} footer={footer ?? (tab ? <TabBar active="/account" /> : undefined)}>
        {children}
      </ScreenFrame>
      <AccountNotice />
    </>
  );
}

export function SubBar({ title }: { title: string }) {
  return (
    <header data-sub-bar="" style={{ display: "flex", alignItems: "center", gap: "var(--space-stack-xs)", padding: "var(--space-inset-lg) var(--space-inset-md) var(--space-inset-sm) var(--space-stack-xs)" }}>
      <IconButton variant="Ghost" size="MD" aria-label="Back" icon={<ArrowLeftIcon />} onClick={() => go("/account")} />
      <h1 style={{ margin: 0, fontSize: "var(--font-size-heading-sm)", fontWeight: "var(--font-weight-semibold)" }}>{title}</h1>
    </header>
  );
}

export function AccountSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)", width: "100%" }}>
      <h2 style={eyebrow}>{title}</h2>
      {children}
    </section>
  );
}

export function BalanceBlock({ kicker, value, body }: { kicker: string; value: string; body: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "var(--space-stack-xs)", width: "100%" }}>
      <p style={eyebrow}>{kicker}</p>
      <p style={{ margin: 0, fontSize: "var(--font-size-heading-xl)", fontWeight: "var(--font-weight-semibold)" }}>{value}</p>
      <p style={{ margin: 0, color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-xs)" }}>{body}</p>
    </div>
  );
}

export function NoteCard({ title, body }: { title: string; body: string }) {
  return (
    <div style={surfaceCard}>
      <p style={{ margin: 0, fontSize: "var(--font-size-body-sm)", fontWeight: "var(--font-weight-semibold)" }}>{title}</p>
      <p style={{ margin: 0, color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-xs)" }}>{body}</p>
    </div>
  );
}

export function SettingsLink({ href, title, supporting }: { href: string; title: string; supporting: string }) {
  return (
    <Link href={href} style={rowControl}>
      <ListItem lines="Two" state="Default" title={title} supporting={supporting} showAvatar={false} showMeta={false} showChevron />
    </Link>
  );
}

export function SettingsButton({ title, supporting, onClick }: { title: string; supporting: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} style={rowControl}>
      <ListItem lines="Two" state="Default" title={title} supporting={supporting} showAvatar={false} showMeta={false} showChevron />
    </button>
  );
}

export function Scrim({ children }: { children: ReactNode }) {
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 20, display: "flex", alignItems: "center", justifyContent: "center", padding: "var(--space-inset-lg)", background: "color-mix(in srgb, var(--color-background-inverse) calc(var(--opacity-scrim) * 100%), transparent)" }}>
      {children}
    </div>
  );
}

function AccountNotice() {
  const { notice, noticeTone, setNotice } = useFridge();
  const [hidden, setHidden] = useState<string | null>(null);
  useEffect(() => {
    setHidden(null);
  }, [notice]);
  if (!notice || hidden === notice) return null;
  return (
    <div style={{ position: "fixed", right: 0, bottom: 0, left: 0, zIndex: 30, padding: "var(--space-inset-md)" }}>
      <Toast tone={noticeTone} title={notice} showBody={false} showAction={false} onClose={() => { setHidden(notice); setNotice(null); }} />
    </div>
  );
}
