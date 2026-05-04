import type { ReactNode } from "react";

import { BrandMark } from "@/components/layout/BrandMark";
import { ButtonLink } from "@/components/ui/Button";

type PublicShellProps = {
  children: ReactNode;
};

export function PublicShell({ children }: PublicShellProps) {
  return (
    <div className="min-h-screen bg-surface-black text-white">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-surface-black/90 backdrop-blur">
        <div className="section-shell flex min-h-16 items-center justify-between gap-4">
          <BrandMark />
          <nav aria-label="Public navigation" className="hidden items-center gap-6 text-sm font-semibold text-surface-muted md:flex">
            <a className="transition hover:text-white" href="/landing#services">
              Services
            </a>
            <a className="transition hover:text-white" href="/magazine">
              Magazine
            </a>
            <a className="transition hover:text-white" href="/auth/login">
              Login
            </a>
          </nav>
          <ButtonLink className="hidden sm:inline-flex" href="/landing#start" variant="secondary">
            Start
          </ButtonLink>
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
}
