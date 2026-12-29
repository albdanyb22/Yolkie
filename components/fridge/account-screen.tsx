"use client";

import { useRef, useState } from "react";
import { go } from "../../lib/fridge/navigate";
import { addressSummary, confirmedHandoffs, handoffSentence, historyPoints, isVerified, notificationsLine, pendingPoints, pointMeta, pointSupport, pointsBalance, shoppingLine, verificationLine } from "../../lib/fridge/account";
import { radiusLabel } from "../../lib/fridge/nearby";
import { useFridge } from "../../lib/fridge/store";
import { Avatar } from "../ui/avatar";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { ListItem } from "../ui/list-item";
import { AccountFrame, AccountSection, BalanceBlock, NOT_DESIGNED, SettingsButton, SettingsLink, surfaceCard } from "./account-bits";
import { NotificationDemo } from "./notification-demo";

export function AccountScreen() {
  const { user, address, settings, points, setNotice } = useFridge();
  const [demo, setDemo] = useState(false);
  const hold = useRef<number | null>(null);
  const soon = () => setNotice(NOT_DESIGNED, "Info");
  function press() {
    hold.current = window.setTimeout(() => setDemo(true), 600);
  }
  function release() {
    if (hold.current === null) return;
    window.clearTimeout(hold.current);
    hold.current = null;
  }
  return (
    <>
    <AccountFrame
      tab
      header={
        <header data-page-title="" style={{ padding: "var(--space-inset-lg) var(--space-inset-md) var(--space-inset-md)" }}>
          <h1
            onPointerDown={press}
            onPointerUp={release}
            onPointerLeave={release}
            onPointerCancel={release}
            onContextMenu={(event) => event.preventDefault()}
            style={{ margin: 0, fontSize: "var(--font-size-heading-lg)", fontWeight: "var(--font-weight-semibold)" }}
          >
            Account
          </h1>
        </header>
      }
    >
      <main style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-lg)", padding: "var(--space-inset-sm) var(--space-inset-md) var(--space-inset-lg)" }}>
        <Profile name={user.name} initials={user.initials} district={address.district} since={user.memberSince} photo={user.photoSrc} verified={isVerified(user)} />
        <div style={surfaceCard}>
          <BalanceBlock kicker="Your points" value={`${pointsBalance(points)} points`} body={handoffSentence(confirmedHandoffs(points))} />
          <span className="account-history-link"><Button variant="Link" size="SM" label="See points history" onClick={() => go("/account/points")} style={{ marginTop: "var(--space-stack-xs)" }} /></span>
        </div>
        <div className="account-history">
          {pendingPoints(points).length > 0 ? (
            <AccountSection title="Waiting for confirmation">
              <div role="list" style={{ display: "flex", flexDirection: "column" }}>{pendingPoints(points).map((entry) => <ListItem key={entry.id} lines="Two" title={entry.title} supporting={pointSupport(entry)} meta={pointMeta(entry)} showAvatar={false} showChevron={false} />)}</div>
            </AccountSection>
          ) : null}
          {historyPoints(points).length > 0 ? (
            <AccountSection title="History">
              <div role="list" style={{ display: "flex", flexDirection: "column" }}>{historyPoints(points).map((entry) => <ListItem key={entry.id} lines="Two" title={entry.title} supporting={pointSupport(entry)} meta={pointMeta(entry)} showAvatar={false} showChevron={false} />)}</div>
            </AccountSection>
          ) : null}
        </div>
        <div data-account-links="" style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-lg)" }}>
        <AccountSection title="Sharing">
          <SettingsLink href="/account/address" title="Pickup address" supporting={addressSummary(address)} />
          <SettingsButton title="Nearby radius" supporting={radiusLabel(settings.radius)} onClick={soon} />
        </AccountSection>
        <AccountSection title="Reminders">
          <SettingsLink href="/account/notifications" title="Notifications" supporting={notificationsLine(settings)} />
          <SettingsButton title="Shopping day" supporting={shoppingLine(settings)} onClick={soon} />
        </AccountSection>
        <AccountSection title="Trust and safety">
          <SettingsLink href="/account/verification" title="Verification" supporting={verificationLine(user)} />
          <SettingsButton title="Sharing rules" supporting="What you can and can't share" onClick={soon} />
          <SettingsButton title="Blocked neighbors" supporting="None" onClick={soon} />
          <SettingsButton title="Help" supporting="Questions, report a problem" onClick={soon} />
        </AccountSection>
        <Button variant="Ghost" size="MD" label="Log out" onClick={() => setNotice("You're in demo mode", "Info")} style={{ alignSelf: "flex-start" }} />
        </div>
      </main>
    </AccountFrame>
    {demo ? <NotificationDemo onClose={() => setDemo(false)} /> : null}
    </>
  );
}

function Profile({ name, initials, district, since, photo, verified }: { name: string; initials: string; district: string; since: string; photo?: string; verified: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "var(--space-inset-md)", width: "100%" }}>
      <Avatar type={photo ? "Image" : "Initials"} size="XL" initials={initials} src={photo} />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "var(--space-stack-xs)", minWidth: 0 }}>
        <p style={{ margin: 0, fontSize: "var(--font-size-heading-sm)", fontWeight: "var(--font-weight-semibold)" }}>{name}</p>
        <p style={{ margin: 0, color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-xs)" }}>{district} · Member since {since}</p>
        {verified ? <Badge tone="Success" emphasis="Subtle" label="Verified neighbor" /> : null}
      </div>
    </div>
  );
}
