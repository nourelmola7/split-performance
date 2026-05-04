"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils/cn";

export type DashboardNavItem = {
  href: string;
  label: string;
};

type DashboardNavProps = {
  items: DashboardNavItem[];
};

export function DashboardNav({ items }: DashboardNavProps) {
  const pathname = usePathname();

  return (
    <nav aria-label="Dashboard navigation" className="space-y-2">
      {items.map((item) => {
        const isActive = pathname === item.href;

        return (
          <Link
            className={cn(
              "block rounded-md px-4 py-3 text-sm font-semibold text-surface-muted transition hover:bg-white/5 hover:text-white",
              isActive && "bg-brand-orange text-white shadow-orange-glow hover:bg-brand-orange"
            )}
            href={item.href}
            key={item.href}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
