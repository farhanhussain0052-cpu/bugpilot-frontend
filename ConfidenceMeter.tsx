import { ButtonHTMLAttributes, ReactNode } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  children: ReactNode;
}

const variants: Record<string, string> = {
  primary:
    "bg-amber text-[#16140f] hover:brightness-110 active:brightness-95 shadow-[0_0_0_1px_rgba(242,169,59,0.4)]",
  secondary:
    "bg-surface-raised text-text-primary border border-border hover:border-amber/60",
  ghost: "bg-transparent text-text-muted hover:text-text-primary hover:bg-surface-raised",
  danger: "bg-transparent text-danger border border-danger/40 hover:bg-danger/10",
};

export function Button({ variant = "primary", className = "", children, ...props }: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-medium transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
