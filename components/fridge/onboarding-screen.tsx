"use client";

import { go } from "../../lib/fridge/navigate";
import { useState } from "react";
import { ArrowLeftIcon } from "../../lib/icons";
import {
  BRUNCHES,
  CALLS,
  ONBOARDING_STEPS,
  brunchById,
  callById,
  readyNotice,
  type BrunchId,
  type CallId,
} from "../../lib/fridge/onboarding";
import { useFridge } from "../../lib/fridge/store";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { CarouselIndicator } from "../ui/carousel-indicator";
import { Chip } from "../ui/chip";
import { IconButton } from "../ui/icon-button";
import { Media } from "../ui/media";

const LABELS = ["Let's set the table", "This plate", "This call", "Open my fridge"] as const;

export function OnboardingScreen() {
  const { setNotice } = useFridge();
  const [index, setIndex] = useState(0);
  const [plate, setPlate] = useState<BrunchId>("huevos");
  const [guest, setGuest] = useState<CallId>("lucia");
  const step = ONBOARDING_STEPS[index];
  const brunch = brunchById(plate);
  const person = callById(guest);

  function next() {
    if (index < ONBOARDING_STEPS.length - 1) {
      setIndex(index + 1);
      return;
    }
    setNotice(readyNotice(plate, guest));
    go("/fridge");
  }

  return (
    <div style={{ height: "var(--vv-height, 100dvh)", display: "flex", flexDirection: "column", overflow: "hidden", background: "var(--color-background-canvas)", color: "var(--color-text-primary)", fontFamily: "var(--font-jakarta), sans-serif" }}>
      <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "var(--space-inset-md)" }}>
        {index > 0 ? (
          <IconButton variant="Ghost" size="SM" aria-label="Back" icon={<ArrowLeftIcon />} onClick={() => setIndex(index - 1)} />
        ) : (
          <span style={{ width: "var(--size-control-sm)" }} />
        )}
        <span role="group" aria-label="Onboarding progress" style={{ display: "flex" }}>
          {ONBOARDING_STEPS.map((name, dot) => (
            <CarouselIndicator key={name} selected={dot === index ? "True" : "False"} label={`Step ${dot + 1} of ${ONBOARDING_STEPS.length}`} />
          ))}
        </span>
        <span style={{ width: "var(--size-control-sm)" }} />
      </header>
      <main key={step} className="ds-crossfade" style={{ flex: 1, minHeight: 0, overflowY: "auto", display: "flex", flexDirection: "column", gap: "var(--space-stack-lg)", padding: "0 var(--space-inset-md) var(--space-inset-lg)" }}>
        {step === "welcome" ? <Welcome /> : null}
        {step === "plate" ? (
          <Choice title="What are we making?" body="Pick the brunch. We'll look in the fridge for it." photo={brunch.photo} alt={brunch.label} note={brunch.line} options={BRUNCHES} value={plate} onPick={setPlate} />
        ) : null}
        {step === "call" ? (
          <Choice title="Who gets the call?" body="One more plate. Then you call her." photo="/fridge/strawberries.jpg" alt="Strawberries for the table" note={person.line} options={CALLS} value={guest} onPick={setGuest} />
        ) : null}
        {step === "ready" ? (
          <Ready plate={brunch.label} guest={person.label} line={person.id === "later" ? brunch.line : `${brunch.label} for ${person.label}. ${person.line}`} photo={brunch.photo} />
        ) : null}
      </main>
      <footer style={{ flexShrink: 0, display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)", padding: "var(--space-inset-md) var(--space-inset-md) calc(var(--space-inset-lg) + env(safe-area-inset-bottom))", background: "var(--color-background-canvas)" }}>
        <Button variant="Primary" size="LG" label={LABELS[index]} style={{ width: "100%" }} onClick={next} />
        {step === "welcome" ? <Button variant="Link" size="SM" label="Skip to my fridge" style={{ width: "100%" }} onClick={() => go("/fridge")} /> : null}
      </footer>
    </div>
  );
}

function Welcome() {
  return (
    <>
      <Hero src="/fridge/skillet.jpg" alt="A skillet ready for brunch" tall />
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-md)" }}>
        <Badge tone="Brand" label="Saturday table" />
        <h1 style={{ margin: 0, fontSize: "var(--font-size-heading-2xl)", fontWeight: "var(--font-weight-semibold)", lineHeight: 1.1 }}>Brunch y llámala</h1>
        <p style={{ margin: 0, color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-base)" }}>The table starts with what&apos;s already cold. Then you call her.</p>
      </div>
    </>
  );
}

function Choice<T extends string>({
  title,
  body,
  photo,
  alt,
  note,
  options,
  value,
  onPick,
}: {
  title: string;
  body: string;
  photo: string;
  alt: string;
  note: string;
  options: readonly { id: T; label: string }[];
  value: T;
  onPick: (id: T) => void;
}) {
  return (
    <>
      <Copy title={title} body={body} />
      <Hero src={photo} alt={alt} />
      <div role="radiogroup" aria-label={title} style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)" }}>
        {options.map((option) => (
          <Chip key={option.id} block role="radio" label={option.label} selected={option.id === value ? "True" : "False"} aria-checked={option.id === value} showLeadingIcon onClick={() => onPick(option.id)} />
        ))}
      </div>
      <p style={{ margin: 0, color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-sm)" }}>{note}</p>
    </>
  );
}

function Ready({ plate, guest, line, photo }: { plate: string; guest: string; line: string; photo: string }) {
  return (
    <>
      <Copy title="The table is set" body="Open the fridge, see what you can make, then make the call." />
      <Card variant="Outlined" showAction={false} showBadge={false} kicker="Brunch y llámala" title={`${plate} · ${guest}`} body={line} media={<Hero src={photo} alt={plate} />} />
    </>
  );
}

function Copy({ title, body }: { title: string; body: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)" }}>
      <h1 style={{ margin: 0, fontSize: "var(--font-size-heading-lg)", fontWeight: "var(--font-weight-semibold)" }}>{title}</h1>
      <p style={{ margin: 0, color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-sm)" }}>{body}</p>
    </div>
  );
}

function Hero({ src, alt, tall = false }: { src: string; alt: string; tall?: boolean }) {
  const height = tall ? "var(--size-dialog-sm)" : "var(--size-media-h)";
  return (
    <div style={{ width: "100%", ["--size-media-w" as string]: "100%", ["--size-media-h" as string]: height }}>
      <Media alt={alt} src={src} radius="var(--radius-card)" />
    </div>
  );
}
