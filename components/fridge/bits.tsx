import type { CSSProperties, ReactNode } from "react";
import { Media } from "../ui/media";

export function Photo({ alt, src, size, fallback = "None", radius }: { alt: string; src?: string; size: "row" | "list" | "hero"; fallback?: "None" | "Loading"; radius?: string }) {
  const token = size === "list" ? "var(--spacing-40)" : size === "hero" ? "100%" : "var(--spacing-48)";
  const height = size === "hero" ? "var(--size-media-h)" : token;
  const style = {
    display: "block",
    width: size === "hero" ? "100%" : token,
    height,
    flexShrink: 0,
    "--size-media-w": token,
    "--size-media-h": height,
  } as CSSProperties;
  return (
    <span style={style}>
      <Media alt={alt} fallback={fallback} radius={radius} src={src} />
    </span>
  );
}

export function Heading({ children }: { children: ReactNode }) {
  return (
    <h2 style={{ margin: 0, flex: 1, fontSize: "var(--font-size-heading-sm)", fontWeight: "var(--font-weight-semibold)", color: "var(--color-text-primary)" }}>
      {children}
    </h2>
  );
}

export function CategoryLabel({ children }: { children: ReactNode }) {
  return (
    <p style={{ margin: 0, color: "var(--color-text-tertiary)", fontSize: "var(--font-size-overline)", fontWeight: "var(--font-weight-semibold)", textTransform: "uppercase" }}>
      {children}
    </p>
  );
}

export function stackStyle(): CSSProperties {
  return {
    display: "flex",
    flexDirection: "column",
    gap: "var(--space-stack-md)",
    padding: "var(--space-stack-sm) var(--space-inset-md) var(--space-inset-lg)",
    background: "var(--color-background-canvas)",
  };
}
