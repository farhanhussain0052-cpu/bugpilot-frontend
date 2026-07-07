import { ReactNode } from "react";

export function Card({
  children,
  className = "",
  accent,
}: {
  children: ReactNode;
  className?: string;
  accent?: "amber" | "cyan" | "danger";
}) {
  const accentBorder =
    accent === "amber"
      ? "border-l-2 border-l-amber"
      : accent === "cyan"
      ? "border-l-2 border-l-cyan"
      : accent === "danger"
      ? "border-l-2 border-l-danger"
      : "";

  return (
    <div
      className={`bg-surface border border-border rounded-lg p-5 md:p-6 ${accentBorder} ${className}`}
    >
      {children}
    </div>
  );
}
