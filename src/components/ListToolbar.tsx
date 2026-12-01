import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../lib/cn.js";

export interface ListToolbarProps extends Omit<HTMLAttributes<HTMLDivElement>, "children" | "title"> {
  title: ReactNode;
  resultCount?: ReactNode;
  filters?: ReactNode;
  actions?: ReactNode;
}

const controlsClassName = "flex min-w-0 max-w-full flex-wrap items-center gap-2 [&>*]:box-border [&>*]:min-w-0 [&>*]:max-w-full";

export function ListToolbar({ title, resultCount, filters, actions, className, ...props }: ListToolbarProps) {
  return (
    <div
      {...props}
      className={cn("uui-root flex min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-3", className)}
    >
      <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1 wrap-anywhere">
        {title}
        {resultCount != null && <div className="text-sm text-uui-text-secondary">{resultCount}</div>}
      </div>
      {filters != null && <div className={controlsClassName}>{filters}</div>}
      {actions != null && <div className={controlsClassName}>{actions}</div>}
    </div>
  );
}
