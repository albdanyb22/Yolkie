import type { ButtonVariant } from "../../lib/button-tone";
import { CheckIcon, CloseIcon, InfoIcon } from "../../lib/icons";
import { Button } from "./button";

export const BANNER_TONES = ["Info", "Success", "Warning", "Error"] as const;
export type BannerTone = (typeof BANNER_TONES)[number];

const tonePaint: Record<BannerTone, { bg: string; border: string; color: string }> = {
  Info: { bg: "var(--color-status-info-bg)", border: "var(--color-status-info-border)", color: "var(--color-status-info-text)" },
  Success: { bg: "var(--color-status-success-bg)", border: "var(--color-status-success-border)", color: "var(--color-status-success-text)" },
  Warning: { bg: "var(--color-status-warning-bg)", border: "var(--color-status-warning-border)", color: "var(--color-status-warning-text)" },
  Error: { bg: "var(--color-status-error-bg)", border: "var(--color-status-error-border)", color: "var(--color-status-error-text)" },
};

export function Banner({
  tone = "Info",
  message = "Scheduled maintenance on Sunday 24 August, 02:00–04:00 UTC.",
  actionLabel = "Read more",
  actionVariant = "Ghost",
  showAction = true,
  showClose = true,
  showIcon = true,
  contained = false,
  onAction,
}: {
  tone?: BannerTone;
  message?: string;
  actionLabel?: string;
  actionVariant?: ButtonVariant;
  showAction?: boolean;
  showClose?: boolean;
  showIcon?: boolean;
  contained?: boolean;
  onAction?: () => void;
}) {
  const paint = tonePaint[tone];
  return (
    <div
      style={{
        display: "flex",
        alignItems: contained ? "flex-start" : "center",
        gap: "var(--space-inline-md)",
        minHeight: "var(--size-control-md)",
        padding: "var(--space-inset-sm) var(--space-inset-lg)",
        background: paint.bg,
        color: paint.color,
        borderRadius: contained ? "var(--radius-card)" : undefined,
        border: contained ? `var(--border-hairline) solid ${paint.border}` : undefined,
        borderBottom: contained ? undefined : `var(--border-hairline) solid ${paint.border}`,
      }}
    >
      {showIcon ? (tone === "Success" && contained ? <CheckIcon size="var(--size-icon-md)" /> : <InfoIcon />) : null}
      <p style={{ margin: 0, flex: 1, fontSize: "var(--font-size-body-sm)", fontWeight: contained ? "var(--font-weight-semibold)" : undefined }}>{message}</p>
      {showAction ? <Button variant={actionVariant} size="SM" label={actionLabel} onClick={onAction} /> : null}
      {showClose ? <Button variant="Ghost" size="XS" showLabel={false} leadingIcon leadingIconSwap={<CloseIcon />} aria-label="Close" /> : null}
    </div>
  );
}
