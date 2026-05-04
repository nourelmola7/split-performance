import type { SelectHTMLAttributes } from "react";

import { cn } from "@/lib/utils/cn";

type SelectFieldProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label?: string;
  options: Array<{
    label: string;
    value: string;
  }>;
};

export function SelectField({ className, id, label, options, ...props }: SelectFieldProps) {
  return (
    <label className="block" htmlFor={id}>
      {label ? (
        <span className="mb-2 block text-sm font-semibold text-white">{label}</span>
      ) : null}
      <select className={cn("input", className)} id={id} {...props}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
