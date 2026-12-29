"use client";

import { useEffect, useRef, useState } from "react";
import { go, goBack } from "../../lib/fridge/navigate";
import { cookedPatch, minuteLabel, recipeById, recipeDetail, type IngredientRow, type RecipeStep } from "../../lib/fridge/recipes";
import { useFridge } from "../../lib/fridge/store";
import { CheckIcon, ChevronLeftIcon, ClockIcon } from "../../lib/icons";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Chip } from "../ui/chip";
import { IconButton } from "../ui/icon-button";
import { Skeleton } from "../ui/skeleton";
import { Toast } from "../ui/toast";
import { Heading, Photo } from "./bits";
import { MadeItSheet } from "./recipe-sheet";
import { ScreenFrame } from "./screen-frame";

const footerSpace = "calc(var(--size-control-lg) + var(--space-inset-md) + var(--space-inset-md))";

export function RecipeScreen({ recipeId, state }: { recipeId: string; state?: string }) {
  const store = useFridge();
  const recipe = recipeById(recipeId);
  const detail = recipe ? recipeDetail(recipe, store.items, state === "ingredient-used-up" ? recipe.fridge[0]?.itemId : undefined) : null;
  const [sheet, setSheet] = useState(state === "made-it-sheet");
  const [checked, setChecked] = useState<string[]>(() => detail?.fridge.flatMap((row) => (row.itemId ? [row.itemId] : [])) ?? []);
  const [hideDone, setHideDone] = useState(false);
  const [solid, setSolid] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);
  const madeRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = heroRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setSolid(!entry.isIntersecting), { threshold: 0 });
    observer.observe(node);
    return () => observer.disconnect();
  }, [state, recipeId]);

  function leave() {
    if (window.history.length > 1) goBack();
    else go("/fridge");
  }

  function closeSheet() {
    madeRef.current?.querySelector("button")?.focus();
    setSheet(false);
  }

  function openSheet() {
    setChecked(detail?.fridge.flatMap((row) => (row.itemId ? [row.itemId] : [])) ?? []);
    setSheet(true);
  }

  function updateFridge() {
    detail?.fridge.forEach((row) => {
      if (!row.itemId || !row.use || !checked.includes(row.itemId)) return;
      const item = store.items.find((entry) => entry.id === row.itemId);
      if (!item) return;
      const next = cookedPatch(item, row.use);
      if (next.remove) store.remove(item.id);
      else if (next.patch) store.save(item.id, next.patch);
    });
    store.setNotice("Fridge updated");
    go("/fridge");
  }

  if (state === "loading") return <RecipeLoading onBack={leave} />;
  if (!recipe || !detail) return <RecipeMissing onBack={leave} />;

  const done = state === "made-it-done" && !hideDone;

  return (
    <ScreenFrame overlay solid={solid} header={<RecipeNav solid={solid} onBack={leave} />} footer={
      <footer style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)", padding: "var(--space-inset-md)", background: "var(--color-background-surface)", borderTop: "var(--border-hairline) solid var(--color-border-subtle)" }}>
        <span ref={madeRef}>
          <Button variant="Primary" size="LG" label="I already made it" style={{ width: "100%" }} onClick={openSheet} />
        </span>
      </footer>
    }>
      <div ref={heroRef}>
        <Photo alt={recipe.title} src={recipe.image} size="hero" radius="var(--radius-none)" />
      </div>
      <article style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-lg)", padding: "var(--space-inset-lg) var(--space-inset-md)" }}>
        <header style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)" }}>
          <h1 style={{ margin: 0, fontSize: "var(--font-size-heading-lg)", fontWeight: "var(--font-weight-semibold)", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{recipe.title}</h1>
          <p style={{ margin: 0, color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-sm)" }}>{`${recipe.time} · ${recipe.servings} · ${recipe.level}`}</p>
        </header>
        <section style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)" }}>
          <p style={{ margin: 0, fontSize: "var(--font-size-body-sm)" }}>{detail.summary}</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-inline-sm)" }}>
            {detail.chips.map((row) => (
              <Chip key={row.itemId} label={row.name} />
            ))}
          </div>
        </section>
        {detail.fridge.length > 0 ? <IngredientGroup title={`From your fridge (${detail.fridge.length})`} rows={detail.fridge} /> : null}
        <IngredientGroup title="You'll also need" rows={detail.pantry} />
        <RecipeSteps steps={recipe.steps} />
      </article>
      {done ? (
        <div style={{ position: "fixed", right: 0, bottom: footerSpace, left: 0, zIndex: 3, padding: "var(--space-inset-md)" }}>
          <Toast tone="Success" title="Fridge updated" showBody={false} showAction={false} onClose={() => setHideDone(true)} />
        </div>
      ) : null}
      {sheet ? (
        <MadeItSheet
          rows={detail.fridge}
          checked={checked}
          onToggle={(id) => setChecked((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]))}
          onClose={closeSheet}
          onUpdate={updateFridge}
        />
      ) : null}
    </ScreenFrame>
  );
}

function RecipeNav({ solid, onBack }: { solid: boolean; onBack: () => void }) {
  return (
    <header style={{ display: "flex", alignItems: "center", padding: "var(--space-stack-sm) var(--space-inset-md)", background: solid ? "var(--color-background-surface)" : "transparent" }}>
      <IconButton variant="Ghost" size="MD" aria-label="Back" icon={<ChevronLeftIcon />} onClick={onBack} />
    </header>
  );
}

function RecipeSteps({ steps }: { steps: RecipeStep[] }) {
  const [done, setDone] = useState<number[]>([]);
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-md)" }}>
      <Heading>Steps</Heading>
      <ol style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column" }}>
        {steps.map((step, index) => (
          <StepRow
            key={step.text}
            step={step}
            number={index + 1}
            last={index === steps.length - 1}
            done={done.includes(index)}
            onToggle={() => setDone((current) => (current.includes(index) ? current.filter((item) => item !== index) : [...current, index]))}
          />
        ))}
      </ol>
    </section>
  );
}

function StepRow({ step, number, last, done, onToggle }: { step: RecipeStep; number: number; last: boolean; done: boolean; onToggle: () => void }) {
  const spoken = step.minutes ? `Step ${number}, ${step.text}, ${minuteLabel(step.minutes)}` : `Step ${number}, ${step.text}`;
  return (
    <li style={last ? undefined : { paddingBottom: "var(--space-inset-sm)", marginBottom: "var(--space-inset-sm)", borderBottom: "var(--border-hairline) solid var(--color-border-subtle)" }}>
      <button
        type="button"
        aria-pressed={done}
        aria-label={spoken}
        onClick={onToggle}
        style={{ display: "flex", alignItems: "flex-start", gap: "var(--space-inline-md)", width: "100%", minHeight: "var(--size-control-md)", padding: 0, border: "none", background: "transparent", textAlign: "left", cursor: "pointer", color: "inherit", font: "inherit" }}
      >
        <span aria-hidden="true" style={{ display: "inline-flex", flexShrink: 0, alignItems: "center", justifyContent: "center", width: "var(--size-control-xs)", height: "var(--size-control-xs)", borderRadius: "var(--radius-pill)", background: done ? "var(--color-background-brand-subtle)" : "var(--color-background-subtle)", color: done ? "var(--color-icon-brand)" : "var(--color-text-primary)", fontSize: "var(--font-size-body-sm)", fontWeight: "var(--font-weight-semibold)" }}>
          {done ? <CheckIcon size="var(--size-icon-sm)" /> : number}
        </span>
        <span style={{ display: "flex", flex: 1, flexDirection: "column", gap: "var(--space-stack-xs)", minWidth: 0 }}>
          <span style={{ fontSize: "var(--font-size-body-base)", lineHeight: "var(--font-size-24)", color: done ? "var(--color-text-secondary)" : "var(--color-text-primary)" }}>{step.text}</span>
          {step.minutes ? (
            <span aria-label={minuteLabel(step.minutes)} style={{ display: "flex", alignItems: "center", gap: "var(--space-inline-sm)", color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-sm)" }}>
              <ClockIcon size="var(--size-icon-sm)" />
              <span aria-hidden="true">{`${step.minutes} min`}</span>
            </span>
          ) : null}
        </span>
      </button>
    </li>
  );
}

function IngredientGroup({ title, rows }: { title: string; rows: IngredientRow[] }) {
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)" }}>
      <Heading>{title}</Heading>
      {rows.map((row) => (
        <div key={`${row.name}-${row.amount}`} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "var(--space-inline-sm)", paddingBlock: "var(--space-inset-sm)", borderBottom: "var(--border-hairline) solid var(--color-border-subtle)" }}>
          <span style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-xs)" }}>
            <span style={{ fontSize: "var(--font-size-body-sm)", fontWeight: "var(--font-weight-semibold)" }}>{row.name}</span>
            {row.amount ? <span style={{ color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-xs)" }}>{row.amount}</span> : null}
            {row.optional ? <span style={{ color: "var(--color-text-tertiary)", fontSize: "var(--font-size-body-xs)" }}>Optional</span> : null}
            {row.gone ? <span style={{ color: "var(--color-text-tertiary)", fontSize: "var(--font-size-body-xs)" }}>Not in your fridge anymore</span> : null}
          </span>
          {row.badge ? <Badge tone="Neutral" emphasis="Subtle" label={row.badge} /> : null}
        </div>
      ))}
    </section>
  );
}

function RecipeLoading({ onBack }: { onBack: () => void }) {
  return (
    <div style={{ minHeight: "100dvh", background: "var(--color-background-canvas)", fontFamily: "var(--font-jakarta), sans-serif" }}>
      <RecipeNav solid onBack={onBack} />
      <Photo alt="" size="hero" fallback="Loading" radius="var(--radius-none)" />
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-md)", padding: "var(--space-inset-lg) var(--space-inset-md)" }}>
        <Skeleton shape="Line" />
        <Skeleton shape="Block" />
        <Skeleton shape="Line" />
        <Skeleton shape="Block" />
      </div>
    </div>
  );
}

function RecipeMissing({ onBack }: { onBack: () => void }) {
  return (
    <div style={{ minHeight: "100dvh", background: "var(--color-background-canvas)", fontFamily: "var(--font-jakarta), sans-serif" }}>
      <RecipeNav solid onBack={onBack} />
      <div style={{ padding: "var(--space-inset-lg) var(--space-inset-md)" }}>
        <h1 style={{ margin: 0, fontSize: "var(--font-size-heading-lg)", fontWeight: "var(--font-weight-semibold)" }}>This recipe isn&apos;t available.</h1>
      </div>
    </div>
  );
}
