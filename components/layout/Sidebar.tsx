import { DashboardNav, type DashboardNavItem } from "@/components/layout/DashboardNav";
import type { UserRole } from "@/lib/auth/types";

type SidebarProps = {
  role?: UserRole;
};

const adminNavItems: DashboardNavItem[] = [
  { href: "/dashboard/admin", label: "Overview" },
  { href: "/dashboard/admin/users", label: "User Management" },
  { href: "/dashboard/admin/leads", label: "Leads" },
  { href: "/dashboard/admin/payments", label: "Payments" },
  { href: "/dashboard/admin/subscriptions", label: "Subscriptions" },
  { href: "/dashboard/admin/plans", label: "Plan Builder" },
  { href: "/dashboard/admin/magazine", label: "Magazine" },
  { href: "/dashboard/admin/activity", label: "Activity Logs" }
];

const coachNavItems: DashboardNavItem[] = [
  { href: "/dashboard/coach", label: "Overview" },
  { href: "/dashboard/coach#players", label: "Players" },
  { href: "/dashboard/coach/plans", label: "Plan Builder" },
  { href: "/dashboard/coach#messages", label: "Messages" }
];

const playerNavItems: DashboardNavItem[] = [
  { href: "/dashboard/player", label: "Overview" },
  { href: "/dashboard/player#training", label: "Training Plan" },
  { href: "/dashboard/player#nutrition", label: "Nutrition" },
  { href: "/dashboard/player#progress", label: "Progress" }
];

function getNavItems(role?: UserRole) {
  if (role === "Admin") {
    return adminNavItems;
  }

  if (role === "Coach") {
    return coachNavItems;
  }

  if (role === "Player") {
    return playerNavItems;
  }

  return adminNavItems;
}

export function Sidebar({ role }: SidebarProps) {
  const navItems = getNavItems(role);

  return (
    <aside className="hidden w-72 shrink-0 border-r border-white/10 bg-surface-ink px-5 py-6 lg:block">
      <div className="mb-8">
        <div className="text-xs font-bold text-brand-orange">{role ?? "Dashboard"}</div>
        <h2 className="mt-2 text-xl">Performance Hub</h2>
      </div>
      <DashboardNav items={navItems} />
    </aside>
  );
}
