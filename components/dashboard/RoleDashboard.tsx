import { Card } from "@/components/ui/Card";
import type { UserRole } from "@/lib/auth/types";

type RoleDashboardProps = {
  role: UserRole;
};

const roleCopy: Record<UserRole, string> = {
  Admin: "Manage coaches, players, programs, and platform operations.",
  Coach: "Review athletes, assign training blocks, and track performance feedback.",
  Player: "View your plan, track your sessions, and stay aligned with your coach."
};

export function RoleDashboard({ role }: RoleDashboardProps) {
  return (
    <div className="space-y-6">
      <section>
        <div className="text-sm font-bold text-brand-orange">{role} Dashboard</div>
        <h1 className="mt-2 text-3xl sm:text-4xl">Welcome {role}</h1>
        <p className="mt-3 max-w-2xl leading-7">{roleCopy[role]}</p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {["Today", "This Week", "Next Action"].map((label) => (
          <Card className="p-5" key={label}>
            <div className="text-sm font-semibold text-surface-muted">{label}</div>
            <div className="mt-3 text-2xl font-black text-white">Placeholder</div>
          </Card>
        ))}
      </section>

      <Card className="p-5 sm:p-6">
        <h2 className="text-2xl">Role Workspace</h2>
        <p className="mt-3 leading-7">
          This area is ready for {role.toLowerCase()}-specific modules once backend services are added.
        </p>
      </Card>
    </div>
  );
}
