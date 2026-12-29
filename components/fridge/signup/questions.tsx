"use client";

import { go } from "../../../lib/fridge/navigate";
import { DIGEST_TIMES, DISTRICTS, RADIUS_OPTIONS, SHOPPING_SLOTS, clipName, districtReady, nameReady, shoppingReady } from "../../../lib/fridge/signup";
import { useFridge } from "../../../lib/fridge/store";
import { Button } from "../../ui/button";
import { Switch } from "../../ui/switch";
import { TextField } from "../../ui/text-field";
import { DayPicker } from "./day-picker";
import { OptionGroup } from "./option-card";
import { QuestionScreen, SignupFooter } from "./shell";

function Continue({ disabled, onClick }: { disabled?: boolean; onClick: () => void }) {
  return (
    <SignupFooter hint>
      <Button variant="Primary" size="LG" label="Continue" disabled={disabled} onClick={onClick} />
    </SignupFooter>
  );
}

export function NameScreen() {
  const { draft, patchDraft } = useFridge();
  return (
    <QuestionScreen
      backHref="/welcome"
      step={1}
      title="What should neighbors call you?"
      helper="Your first name is enough. It's what they see on your posts."
      footer={<Continue disabled={!nameReady(draft.name)} onClick={() => go("/onboarding/district")} />}
    >
      <TextField size="LG" label="First name" showHelper={false} value={draft.name} onChange={(value) => patchDraft({ name: clipName(value) })} />
    </QuestionScreen>
  );
}

export function DistrictScreen() {
  const { draft, patchDraft } = useFridge();
  return (
    <QuestionScreen
      backHref="/onboarding/name"
      step={2}
      title="Where do you live?"
      helper="Neighbors only see an approximate distance, never your address."
      footer={<Continue disabled={!districtReady(draft)} onClick={() => go("/onboarding/shopping")} />}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)" }}>
        <OptionGroup label="Where do you live?" options={DISTRICTS} value={draft.districtId} onChange={(id) => patchDraft({ districtId: id as typeof draft.districtId })} />
        {draft.districtId === "other" ? (
          <TextField
            size="LG"
            label="District"
            showHelper={false}
            value={draft.districtOther}
            onChange={(value) => patchDraft({ districtOther: value })}
          />
        ) : null}
      </div>
    </QuestionScreen>
  );
}

export function ShoppingScreen() {
  const { draft, patchDraft } = useFridge();
  return (
    <QuestionScreen
      backHref="/onboarding/district"
      step={3}
      title="When do you usually shop?"
      helper="We'll remind you to snap your fridge after you get home."
      footer={
        <SignupFooter hint>
          <Button variant="Primary" size="LG" label="Continue" disabled={!shoppingReady(draft)} onClick={() => go("/onboarding/digest")} />
          <p style={{ margin: 0, fontSize: "var(--font-size-body-xs)" }}>You can change this anytime in Account.</p>
        </SignupFooter>
      }
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)" }}>
        <DayPicker value={draft.dayId} onChange={(id) => patchDraft({ dayId: id })} />
        <p style={{ margin: 0, fontSize: "var(--font-size-body-sm)", fontWeight: "var(--font-weight-semibold)" }}>Usually in the…</p>
        <OptionGroup label="Usually in the…" options={SHOPPING_SLOTS} value={draft.windowId} onChange={(id) => patchDraft({ windowId: id as typeof draft.windowId })} />
      </div>
    </QuestionScreen>
  );
}

export function DigestScreen() {
  const { draft, patchDraft } = useFridge();
  return (
    <QuestionScreen
      backHref="/onboarding/shopping"
      step={4}
      title="When should we tell you what to use?"
      helper="One message a day with what needs attention. Never one per item."
      footer={<Continue onClick={() => go("/onboarding/nearby")} />}
    >
      <OptionGroup label="When should we tell you what to use?" options={DIGEST_TIMES} value={draft.digestTime} onChange={(id) => patchDraft({ digestTime: id })} />
    </QuestionScreen>
  );
}

export function NearbyScreen() {
  const { draft, patchDraft } = useFridge();
  return (
    <QuestionScreen
      backHref="/onboarding/digest"
      step={5}
      title="How far would you walk to pick up food?"
      helper="You'll see what neighbors share inside this distance."
      footer={<Continue onClick={() => go("/onboarding/notifications")} />}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)" }}>
        <OptionGroup
          label="How far would you walk to pick up food?"
          showKeys={false}
          options={RADIUS_OPTIONS.map((item) => ({ id: String(item.id), label: item.label, support: item.support }))}
          value={String(draft.radius)}
          onChange={(id) => patchDraft({ radius: Number(id) as typeof draft.radius })}
        />
        <div style={{ padding: "var(--space-inset-sm) var(--space-inset-md)", borderRadius: "var(--radius-control)", border: "var(--border-hairline) solid var(--color-border-default)", background: "var(--color-background-surface)" }}>
          <Switch
            selection={draft.alertsOn ? "On" : "Off"}
            label="Tell me when neighbors share"
            description="Up to 3 alerts a day, only within your distance."
            showDescription
            onChange={(on) => patchDraft({ alertsOn: on })}
          />
        </div>
      </div>
    </QuestionScreen>
  );
}
