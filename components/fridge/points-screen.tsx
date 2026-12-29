"use client";

import { go } from "../../lib/fridge/navigate";
import { historyPoints, pendingPoints, pointMeta, pointSupport, pointsBalance, type PointEntry } from "../../lib/fridge/account";
import { useFridge } from "../../lib/fridge/store";
import { Button } from "../ui/button";
import { EmptyState } from "../ui/empty-state";
import { ListItem } from "../ui/list-item";
import { AccountFrame, AccountSection, BalanceBlock, SubBar } from "./account-bits";

const POINTS_BODY = "You get 10 points each time a neighbor confirms they got your food. Only givers earn points, and they can't be exchanged for money.";
const EMPTY_BODY = "Share food you won't use in time. When a neighbor confirms they got it, you get 10 points.";

export function PointsScreen({ state }: { state?: string }) {
  const { points } = useFridge();
  const pending = pendingPoints(points);
  const history = historyPoints(points);
  const empty = state === "empty" || (pending.length === 0 && history.length === 0);
  return (
    <AccountFrame header={<SubBar title="Points" />}>
      {empty ? <EmptyPoints /> : (
        <main style={{ display: "flex", flex: 1, flexDirection: "column", gap: "var(--space-stack-lg)", padding: "var(--space-inset-sm) var(--space-inset-md) var(--space-inset-lg)" }}>
          <BalanceBlock kicker="Balance" value={`${pointsBalance(points)} points`} body={POINTS_BODY} />
          {pending.length > 0 ? (
            <AccountSection title="Waiting for confirmation">
              <div role="list" style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)" }}>{pending.map((entry) => <PointRow key={entry.id} entry={entry} />)}</div>
            </AccountSection>
          ) : null}
          {history.length > 0 ? (
            <AccountSection title="History">
              <div role="list" style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)" }}>{history.map((entry) => <PointRow key={entry.id} entry={entry} />)}</div>
            </AccountSection>
          ) : null}
        </main>
      )}
    </AccountFrame>
  );
}

function PointRow({ entry }: { entry: PointEntry }) {
  return <ListItem lines="Two" state="Default" title={entry.title} supporting={pointSupport(entry)} meta={pointMeta(entry)} showAvatar={false} showChevron={false} />;
}

function EmptyPoints() {
  return (
    <main style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "var(--space-inset-sm) var(--space-inset-md) var(--space-inset-lg)" }}>
      <EmptyState
        reason="First use"
        showIcon={false}
        title="No points yet"
        body={EMPTY_BODY}
        actions={<Button variant="Primary" size="MD" label="Go to my fridge" onClick={() => go("/fridge")} />}
      />
    </main>
  );
}
