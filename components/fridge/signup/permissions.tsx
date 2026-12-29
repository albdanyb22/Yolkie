"use client";

import { useEffect, useRef, useState } from "react";
import { go as navigate } from "../../../lib/fridge/navigate";
import { shoppingPhrase } from "../../../lib/fridge/account";
import { districtName, nearbySummary } from "../../../lib/fridge/signup";
import { useFridge } from "../../../lib/fridge/store";
import { Button } from "../../ui/button";
import { Dialog } from "../../ui/dialog";
import { Scrim } from "../account-bits";
import { QuestionScreen, SignupFooter, signupPage } from "./shell";

export function NotificationsScreen() {
  const { patchDraft } = useFridge();
  const [ask, setAsk] = useState(false);

  function go(on: boolean) {
    patchDraft({ notificationsOn: on });
    navigate("/onboarding/supermarket");
  }

  return (
    <QuestionScreen
      backHref="/onboarding/nearby"
      step={6}
      title="Let Yolky remind you before food goes off"
      helper="We send one daily summary, plus a note when a neighbor asks for your food. That's it."
      footer={
        <SignupFooter>
          <Button variant="Primary" size="LG" label="Turn on notifications" onClick={() => setAsk(true)} />
          <Button variant="Secondary" size="LG" label="Not now" onClick={() => go(false)} />
          <p style={{ margin: 0, fontSize: "var(--font-size-body-xs)" }}>Without them, you&apos;ll only see alerts inside the app.</p>
        </SignupFooter>
      }
    >
      {ask ? (
        <Scrim>
          <Dialog
            size="SM"
            title="Allow notifications?"
            body="Yolky would send one daily summary and a note when a neighbor asks for your food. This demo will not ask the browser."
            confirmLabel="Allow"
            cancelLabel="Don't allow"
            onConfirm={() => go(true)}
            onCancel={() => go(false)}
          />
        </Scrim>
      ) : null}
    </QuestionScreen>
  );
}

export function SupermarketScreen() {
  const { patchDraft } = useFridge();

  function go(on: boolean) {
    patchDraft({ supermarketOn: on });
    navigate("/onboarding/done");
  }

  return (
    <QuestionScreen
      backHref="/onboarding/notifications"
      optional
      title="Want a nudge after the supermarket?"
      helper="With your location, we notice when you've been shopping and remind you to snap your fridge. It's off unless you turn it on."
      footer={
        <SignupFooter>
          <Button variant="Primary" size="LG" label="Allow location" onClick={() => go(true)} />
          <Button variant="Secondary" size="LG" label="Not now" onClick={() => go(false)} />
          <p style={{ margin: 0, fontSize: "var(--font-size-body-xs)" }}>You can turn it off anytime in Account.</p>
        </SignupFooter>
      }
    />
  );
}

export function DoneScreen() {
  const { draft, finishSignup } = useFridge();
  const heading = useRef<HTMLHeadingElement>(null);
  const name = draft.name.trim() || "Lucía";
  const shopping = draft.dayId && draft.windowId ? shoppingPhrase(draft.dayId, draft.windowId) : "Saturday, 8:00 am to 12:00 pm";

  useEffect(() => {
    heading.current?.focus();
  }, []);

  function leave() {
    finishSignup();
    navigate("/fridge?state=empty");
  }

  return (
    <div className="signup-page" style={signupPage}>
      <div className="signup-stage">
      <div className="signup-column" data-width="welcome">
      <main className="signup-done">
        <h1 ref={heading} tabIndex={-1} style={{ margin: 0, fontSize: "var(--font-size-30)", fontWeight: "var(--font-weight-semibold)", lineHeight: 1.18, outline: "none" }}>You&apos;re all set, {name}</h1>
        <p style={{ margin: 0, fontSize: "var(--font-size-body-base)", lineHeight: 1.4 }}>Snap your fridge once and we&apos;ll keep track from there.</p>
        <dl className="signup-summary" style={{ margin: 0, display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)", padding: "var(--space-inset-sm) var(--space-inset-md)", borderRadius: "var(--radius-control)", border: "var(--border-hairline) solid var(--color-border-default)", background: "var(--color-background-surface)", textAlign: "left", fontSize: "var(--font-size-body-sm)" }}>
          <Row label="Neighborhood" value={districtName(draft) || "Magdalena"} />
          <Row label="Shopping" value={shopping} />
          <Row label="Daily digest" value={draft.digestTime} />
          <Row label="Nearby" value={nearbySummary(draft.radius, draft.alertsOn)} />
        </dl>
      </main>
      <SignupFooter>
        <Button variant="Primary" size="LG" label="Snap my fridge" onClick={leave} />
        <Button variant="Secondary" size="LG" label="Explore first" onClick={leave} />
      </SignupFooter>
      </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", gap: "var(--space-inline-md)" }}>
      <dt style={{ fontWeight: "var(--font-weight-regular)" }}>{label}</dt>
      <dd style={{ margin: 0, fontWeight: "var(--font-weight-semibold)" }}>{value}</dd>
    </div>
  );
}
