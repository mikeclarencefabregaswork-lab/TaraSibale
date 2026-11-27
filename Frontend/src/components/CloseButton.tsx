import React from "react";
import { X } from "lucide-react";

type CloseButtonProps = Omit<React.ComponentPropsWithoutRef<"button">, "children" | "aria-label" | "type"> & {
  label: string;
  tone?: "surface" | "inverse";
};

export function CloseButton({ label, tone = "surface", className = "", ...props }: CloseButtonProps) {
  return (
    <button
      {...props}
      type="button"
      aria-label={label}
      title={props.title ?? label}
      className={`inline-flex size-9 pointer-coarse:size-11 shrink-0 items-center justify-center rounded-md border-0 bg-transparent transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
        tone === "inverse"
          ? "text-white drop-shadow-[0_1px_2px_rgb(2_6_23_/_0.9)] hover:bg-slate-950/45 focus-visible:outline-teal-300"
          : "text-slate-700 hover:bg-slate-900/10 focus-visible:outline-teal-500 dark:text-slate-200 dark:hover:bg-white/10"
      } ${className}`}>
      <X className="size-4" aria-hidden="true" />
    </button>
  );
}
