import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "../../lib/cn";
import {
  buttonPaintVars,
  buttonSizeVars,
  type ButtonSize,
  type ButtonState,
  type ButtonVariant,
} from "../../lib/button-tone";
import { ButtonIcon } from "./button-icon";
import "./button.css";

export type { ButtonSize, ButtonState, ButtonVariant };

export type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  state?: ButtonState;
  label?: string;
  showLabel?: boolean;
  leadingIcon?: boolean;
  trailingIcon?: boolean;
  leadingIconSwap?: ReactNode;
  trailingIconSwap?: ReactNode;
};

export function Button({
  variant = "Primary",
  size = "MD",
  state = "Default",
  label = "Button",
  showLabel = true,
  leadingIcon = false,
  trailingIcon = false,
  leadingIconSwap,
  trailingIconSwap,
  disabled,
  className,
  type = "button",
  style,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || state === "Disabled";
  const sizeVars = buttonSizeVars[size];

  return (
    <button
      type={type}
      disabled={isDisabled}
      data-variant={variant}
      data-size={size}
      data-state={state}
      className={cn("ds-button", className)}
      style={{
        height: sizeVars.height,
        width: showLabel ? undefined : sizeVars.height,
        minWidth: sizeVars.height,
        paddingInline: showLabel ? sizeVars.paddingInline : "var(--spacing-0)",
        gap: sizeVars.gap,
        borderRadius: "var(--radius-control)",
        ...buttonPaintVars(variant, isDisabled ? "Disabled" : state),
        fontFamily: 'var(--font-jakarta), "Plus Jakarta Sans", sans-serif',
        fontSize: sizeVars.fontSize,
        fontWeight: 600,
        lineHeight: "1",
        whiteSpace: "nowrap",
        cursor: isDisabled ? "not-allowed" : "pointer",
        ...style,
      }}
      {...props}
    >
      {leadingIcon ? leadingIconSwap ?? <ButtonIcon size={sizeVars.icon} /> : null}
      {showLabel ? (
        <span style={{ textDecoration: variant === "Link" ? "underline" : "none", textUnderlinePosition: "from-font" }}>
          {label}
        </span>
      ) : null}
      {trailingIcon ? trailingIconSwap ?? <ButtonIcon size={sizeVars.icon} /> : null}
    </button>
  );
}
