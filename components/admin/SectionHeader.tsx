import type { ReactNode } from "react";

type SectionHeaderProps = {
  actions?: ReactNode;
  eyebrow?: string;
  title: string;
  description?: string;
};

export function SectionHeader({ actions, description, eyebrow, title }: SectionHeaderProps) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div>
        {eyebrow ? <div className="text-sm font-bold text-brand-orange">{eyebrow}</div> : null}
        <h1 className="mt-2 text-3xl sm:text-4xl">{title}</h1>
        {description ? <p className="mt-3 max-w-3xl leading-7">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
    </div>
  );
}
