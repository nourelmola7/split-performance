import type { InputHTMLAttributes } from "react";

import { cn } from "@/lib/utils/cn";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
};

export function Input({ className, id, label, ...props }: InputProps) {
  return (
    <label className="block" htmlFor={id}>
      {label ? (
        <span className="mb-2 block text-sm font-semibold text-white">{label}</span>
      ) : null}
      <input className={cn("input", className)} id={id} {...props} />
    </label>
  );
}
