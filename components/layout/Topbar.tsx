import { LogoutButton } from "@/components/auth/LogoutButton";
import { BrandMark } from "@/components/layout/BrandMark";
import { ButtonLink } from "@/components/ui/Button";
import type { AuthUser } from "@/lib/auth/types";

type TopbarProps = {
  user?: AuthUser | null;
};

export function Topbar({ user }: TopbarProps) {
  const initials = user?.name.slice(0, 1).toUpperCase() ?? "U";

  return (
    <header className="flex min-h-16 items-center justify-between gap-4 border-b border-white/10 bg-surface-black px-4 sm:px-6 lg:px-8">
      <BrandMark />
      <div className="hidden lg:block">
        <div className="text-sm font-bold text-white">Athlete Console</div>
        <p className="mt-1 text-xs">
          {user ? `${user.name} - ${user.role}` : "Training, recovery, and coaching in one place."}
        </p>
      </div>
      <div className="flex items-center gap-3">
        <ButtonLink href="/landing" variant="secondary">
          View Site
        </ButtonLink>
        <LogoutButton />
        <div className="flex h-10 w-10 items-center justify-center rounded-md border border-white/10 bg-white/5 text-sm font-bold text-white">
          {initials}
        </div>
      </div>
    </header>
  );
}
