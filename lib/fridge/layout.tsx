"use client";

import { useLayoutEffect, useState } from "react";

export type LayoutMode = "mobile" | "tablet" | "desktop" | "wide";

function tokenPx(name: string): number {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name);
  const value = Number.parseFloat(raw);
  return Number.isFinite(value) ? value : Number.POSITIVE_INFINITY;
}

export function readLayoutMode(): LayoutMode {
  const width = window.innerWidth;
  if (width >= tokenPx("--breakpoint-wide")) return "wide";
  if (width >= tokenPx("--breakpoint-desktop")) return "desktop";
  if (width >= tokenPx("--breakpoint-tablet")) return "tablet";
  return "mobile";
}

export function useLayoutMode(): LayoutMode {
  const [mode, setMode] = useState<LayoutMode>("mobile");

  useLayoutEffect(() => {
    function apply() {
      const next = readLayoutMode();
      setMode(next);
      document.documentElement.dataset.layout = next;
    }
    apply();
    window.addEventListener("resize", apply);
    return () => window.removeEventListener("resize", apply);
  }, []);

  return mode;
}

export function isWideLayout(mode: LayoutMode): boolean {
  return mode === "desktop" || mode === "wide";
}
