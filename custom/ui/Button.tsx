import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "../../src/lib/format";
import "./button-a.css";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "outline";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary: "sp-btn-primary",
  secondary: "sp-btn-secondary",
  outline: "sp-btn-outline",
  ghost: "sp-btn-ghost",
  danger: "sp-btn-danger",
};

const sizes: Record<Size, string> = {
  sm: "h-8 max-sm:h-11 pointer-coarse:h-11 px-3 text-xs gap-1.5",
  md: "h-10 max-sm:h-11 pointer-coarse:h-11 px-4 text-sm gap-2",
  lg: "h-12 px-6 text-base gap-2.5",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "secondary", size = "md", loading, icon, className, children, disabled, type = "button", ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={cn(
        "sp-btn sp-pill sp-focus inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap font-medium disabled:cursor-not-allowed disabled:opacity-60",
        variants[variant],
        sizes[size],
        className,
      )}
      {...rest}
    >
      {loading ? <Loader2 className="size-4 animate-spin" /> : icon}
      {children}
    </button>
  );
});

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  size?: "sm" | "md";
  variant?: "ghost" | "secondary" | "danger";
}

const iconVariants: Record<NonNullable<IconButtonProps["variant"]>, string> = {
  ghost: "sp-iconbtn-ghost",
  secondary: "sp-iconbtn-secondary",
  danger: "sp-iconbtn-danger",
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, size = "md", variant = "ghost", className, children, type = "button", ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        "sp-btn sp-pill sp-focus inline-flex shrink-0 items-center justify-center disabled:cursor-not-allowed disabled:opacity-50",
        size === "sm" ? "size-8 max-sm:size-11 pointer-coarse:size-11" : "size-10 max-sm:size-11 pointer-coarse:size-11",
        iconVariants[variant],
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
});
