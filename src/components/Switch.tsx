import type { InputHTMLAttributes } from "react";
import { cn } from "../lib/cn.js";

export interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "role" | "checked" | "defaultChecked" | "onChange" | "aria-checked"> {
  label: string;
  checked: boolean;
  onChange?: (checked: boolean) => void;
}

export function Switch({ label, checked, disabled, onChange, className, ...props }: SwitchProps) {
  return (
    <label className={cn("inline-flex items-center gap-2.5 text-sm", disabled ? "cursor-not-allowed" : "cursor-pointer")}>
      <input
        {...props}
        role="switch"
        type="checkbox"
        aria-checked={checked}
        className={cn("peer sr-only", className)}
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange?.(event.currentTarget.checked)}
      />
      <span aria-hidden="true" className={cn(
        "relative box-border inline-flex h-6 w-10 shrink-0 items-center rounded-full bg-uui-border-tertiary p-0.5 peer-focus-visible:outline-2 peer-focus-visible:outline-solid peer-focus-visible:outline-offset-2 peer-focus-visible:outline-uui-focus-brand",
        checked && "bg-uui-surface-brand",
        disabled && "opacity-60",
      )}>
        <span className={cn("pointer-events-none size-5 shrink-0 rounded-full bg-uui-surface-primary", checked && "translate-x-4")} />
      </span>
      {label}
    </label>
  );
}
