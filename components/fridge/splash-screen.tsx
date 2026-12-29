"use client";

import { goReplace } from "../../lib/fridge/navigate";
import { isWideLayout, useLayoutMode } from "../../lib/fridge/layout";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Button } from "../ui/button";

const SPLASH_PORTRAIT = "/brand/yolky-splash-9x16.mp4";
const SPLASH_LANDSCAPE = "/brand/yolky-splash-16x9.mp4";
const NEXT_PATH = "/welcome";

export function SplashScreen() {
  const left = useRef(false);
  const wide = isWideLayout(useLayoutMode());
  const [measured, setMeasured] = useState(false);
  const src = wide ? SPLASH_LANDSCAPE : SPLASH_PORTRAIT;

  function enter() {
    if (left.current) return;
    left.current = true;
    goReplace(NEXT_PATH);
  }

  useLayoutEffect(() => {
    setMeasured(true);
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      goReplace(NEXT_PATH);
    }
  }, []);

  return (
    <div
      style={{
        minHeight: "100dvh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--color-background-canvas)",
      }}
    >
      <div
        style={{
          position: "relative",
          height: wide ? "min(100dvh, calc(100vw * 9 / 16))" : "100dvh",
          width: wide ? "min(100vw, calc(100dvh * 16 / 9))" : "min(100vw, calc(100dvh * 9 / 16))",
          background: "var(--color-background-canvas)",
        }}
      >
        {measured ? (
          <video
            key={src}
            src={src}
            autoPlay
            muted
            playsInline
            aria-label="Yolky splash"
            onEnded={enter}
            onError={enter}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : null}
        <div
          style={{
            position: "absolute",
            right: "var(--space-inset-md)",
            bottom: "var(--space-inset-lg)",
          }}
        >
          <Button variant="Secondary" size="SM" label="Skip" onClick={enter} />
        </div>
      </div>
    </div>
  );
}
