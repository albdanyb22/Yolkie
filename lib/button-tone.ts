import type { CSSProperties } from "react";

export const BUTTON_VARIANTS = [
  "Primary",
  "Secondary",
  "Tertiary",
  "Ghost",
  "Link",
  "Error",
] as const;

export const ICON_BUTTON_VARIANTS = [
  "Primary",
  "Secondary",
  "Tertiary",
  "Ghost",
  "Link",
  "Error",
] as const;

export const BUTTON_SIZES = ["XS", "SM", "MD", "LG", "XL"] as const;
export const BUTTON_STATES = [
  "Default",
  "Hover",
  "Focus",
  "Active",
  "Disabled",
  "Invalid",
] as const;

export type ButtonVariant = (typeof BUTTON_VARIANTS)[number];
export type IconButtonVariant = (typeof ICON_BUTTON_VARIANTS)[number];
export type ButtonSize = (typeof BUTTON_SIZES)[number];
export type ButtonState = (typeof BUTTON_STATES)[number];

export type ButtonTone = {
  background: string;
  color: string;
  borderWidth: string;
  borderColor: string;
  boxShadow: string;
};

const none = "0px";
const transparent = "transparent";
const ring = "0 0 0 var(--border-focus-ring) var(--color-yolky-primary)";
const ink = "var(--color-yolky-primary-pressed)";
const gold = "var(--color-yolky-primary-label)";
const white = "var(--color-yolky-danger-label)";

function tone(
  background: string,
  color: string,
  borderWidth = none,
  borderColor = transparent,
  boxShadow = "none",
): ButtonTone {
  return { background, color, borderWidth, borderColor, boxShadow };
}

const primary: Record<ButtonState, ButtonTone> = {
  Default: tone("var(--color-yolky-primary)", gold),
  Hover: tone("var(--color-yolky-primary-hover)", gold),
  Focus: tone("var(--color-yolky-primary)", gold, none, transparent, ring),
  Active: tone("var(--color-yolky-primary-pressed)", gold),
  Disabled: tone("var(--color-yolky-subtle)", ink),
  Invalid: tone("var(--color-yolky-primary)", gold, "var(--border-emphasis)", "var(--color-yolky-error-border)"),
};

const secondary: Record<ButtonState, ButtonTone> = {
  Default: tone("var(--color-yolky-surface)", ink, "var(--border-hairline)", "var(--color-yolky-primary)"),
  Hover: tone("var(--color-yolky-brand-subtle)", ink, "var(--border-hairline)", "var(--color-yolky-primary)"),
  Focus: tone("var(--color-yolky-surface)", ink, "var(--border-hairline)", "var(--color-yolky-primary)", ring),
  Active: tone("var(--color-yolky-brand-subtle)", ink, "var(--border-emphasis)", "var(--color-yolky-primary)"),
  Disabled: tone("var(--color-yolky-surface)", ink, "var(--border-hairline)", "var(--color-yolky-border-subtle)"),
  Invalid: tone("var(--color-yolky-surface)", ink, "var(--border-emphasis)", "var(--color-yolky-error-border)"),
};

const tertiary: Record<ButtonState, ButtonTone> = {
  Default: tone("var(--color-yolky-brand-subtle)", ink),
  Hover: tone("var(--color-yolky-brand-subtle)", ink),
  Focus: tone("var(--color-yolky-brand-subtle)", ink, none, transparent, ring),
  Active: tone("var(--color-yolky-brand-subtle)", ink),
  Disabled: tone("var(--color-yolky-subtle)", ink),
  Invalid: tone("var(--color-yolky-brand-subtle)", ink, "var(--border-emphasis)", "var(--color-yolky-error-border)"),
};

const ghost: Record<ButtonState, ButtonTone> = {
  Default: tone("var(--color-yolky-surface)", ink),
  Hover: tone("var(--color-yolky-brand-subtle)", ink),
  Focus: tone("var(--color-yolky-surface)", ink, none, transparent, ring),
  Active: tone("var(--color-yolky-brand-subtle)", ink, "var(--border-hairline)", "var(--color-yolky-primary)"),
  Disabled: tone(transparent, ink),
  Invalid: tone(transparent, ink, "var(--border-hairline)", "var(--color-yolky-error-border)"),
};

const link: Record<ButtonState, ButtonTone> = {
  Default: tone(transparent, ink),
  Hover: tone(transparent, ink),
  Focus: tone(transparent, ink, none, transparent, ring),
  Active: tone(transparent, ink),
  Disabled: tone(transparent, ink),
  Invalid: tone(transparent, ink, "var(--border-emphasis)", "var(--color-yolky-error-border)"),
};

const error: Record<ButtonState, ButtonTone> = {
  Default: tone("var(--color-yolky-danger)", white),
  Hover: tone("var(--color-yolky-danger-hover)", white),
  Focus: tone("var(--color-yolky-danger)", white, none, transparent, ring),
  Active: tone("var(--color-yolky-danger-pressed)", white),
  Disabled: tone("var(--color-yolky-subtle)", ink),
  Invalid: tone("var(--color-yolky-danger)", white, "var(--border-emphasis)", "var(--color-yolky-error-border)"),
};

const tones: Record<ButtonVariant, Record<ButtonState, ButtonTone>> = {
  Primary: primary,
  Secondary: secondary,
  Tertiary: tertiary,
  Ghost: ghost,
  Link: link,
  Error: error,
};

export function getButtonTone(variant: ButtonVariant, state: ButtonState): ButtonTone {
  return tones[variant][state];
}

function paintVars(prefix: string, paint: ButtonTone): CSSProperties {
  return {
    [`${prefix}background`]: paint.background,
    [`${prefix}color`]: paint.color,
    [`${prefix}border-width`]: paint.borderWidth,
    [`${prefix}border-color`]: paint.borderColor,
    [`${prefix}box-shadow`]: paint.boxShadow,
  };
}

/** Resting tone, plus Hover and Active for pointer hover and click. */
export function buttonPaintVars(variant: ButtonVariant, state: ButtonState): CSSProperties {
  return {
    ...paintVars("--button-", getButtonTone(variant, state)),
    ...paintVars("--button-hover-", getButtonTone(variant, "Hover")),
    ...paintVars("--button-active-", getButtonTone(variant, "Active")),
  };
}

export const buttonSizeVars: Record<
  ButtonSize,
  { height: string; paddingInline: string; gap: string; fontSize: string; icon: string }
> = {
  XS: {
    height: "var(--size-control-xs)",
    paddingInline: "var(--space-inset-sm)",
    gap: "var(--space-inline-sm)",
    fontSize: "var(--font-size-body-xs)",
    icon: "var(--size-icon-xs)",
  },
  SM: {
    height: "var(--size-control-sm)",
    paddingInline: "var(--space-inset-sm)",
    gap: "var(--space-inline-sm)",
    fontSize: "var(--font-size-body-sm)",
    icon: "var(--size-icon-sm)",
  },
  MD: {
    height: "var(--size-control-md)",
    paddingInline: "var(--space-inset-md)",
    gap: "var(--space-inline-sm)",
    fontSize: "var(--font-size-body-sm)",
    icon: "var(--size-icon-md)",
  },
  LG: {
    height: "var(--size-control-lg)",
    paddingInline: "var(--space-inset-lg)",
    gap: "var(--space-inline-md)",
    fontSize: "var(--font-size-body-base)",
    icon: "var(--size-icon-lg)",
  },
  XL: {
    height: "var(--size-control-xl)",
    paddingInline: "var(--space-inset-lg)",
    gap: "var(--space-inline-md)",
    fontSize: "var(--font-size-body-base)",
    icon: "var(--size-icon-xl)",
  },
};
