import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../lib/cn.js";

const tones = {
  info: { label: "안내", classes: "bg-uui-surface-info text-uui-text-info" },
  success: { label: "완료", classes: "bg-uui-surface-positive text-uui-text-positive" },
  error: { label: "오류", classes: "bg-uui-surface-negative text-uui-text-negative" },
} as const;

export interface StatusProps extends Omit<HTMLAttributes<HTMLDivElement>, "role"> {
  tone?: keyof typeof tones;
  announce?: boolean;
  action?: ReactNode;
}

export function Status({ tone = "info", announce = true, action, className, children, ...props }: StatusProps) {
  const hasMessage = children != null && children !== "" && typeof children !== "boolean";
  const role = announce ? (tone === "error" ? "alert" : "status") : undefined;

  return (
    <div
      {...props}
      className={cn(
        "box-border flex flex-wrap items-center gap-3 rounded-lg px-4 py-3 font-[family-name:var(--uui-font-sans)]",
        tones[tone].classes,
        className,
        !hasMessage && !action && "sr-only",
      )}
    >
      <div role={role} className="min-w-0 flex-1 text-sm [overflow-wrap:anywhere]">
        {hasMessage && <><span className="font-semibold">{tones[tone].label}</span>{" "}{children}</>}
      </div>
      {action}
    </div>
  );
}
