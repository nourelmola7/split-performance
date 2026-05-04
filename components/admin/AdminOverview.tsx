"use client";

import { useEffect, useState } from "react";

import { DashboardCard } from "@/components/admin/DashboardCard";
import { SectionHeader } from "@/components/admin/SectionHeader";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Card } from "@/components/ui/Card";
import { getAdminOverviewData } from "@/lib/admin/api";
import { formatCurrency, formatDisplayDate } from "@/lib/admin/formatters";

type OverviewState = Awaited<ReturnType<typeof getAdminOverviewData>>;

export function AdminOverview() {
  const [overview, setOverview] = useState<OverviewState | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadOverview() {
      try {
        const nextOverview = await getAdminOverviewData();

        if (isMounted) {
          setOverview(nextOverview);
          setError(null);
        }
      } catch (loadError) {
        if (isMounted) {
          setError(loadError instanceof Error ? loadError.message : "Unable to load overview.");
        }
      }
    }

    void loadOverview();

    return () => {
      isMounted = false;
    };
  }, []);

  const metrics = overview
    ? [
        {
          label: "Total Players",
          value: String(overview.metrics.totalPlayers),
          detail: "Registered player accounts"
        },
        {
          label: "Active Players",
          value: String(overview.metrics.activePlayers),
          detail: "Recent activity in the last 30 days"
        },
        {
          label: "Total Revenue",
          value: formatCurrency(overview.metrics.totalRevenue),
          detail: "All recorded payments"
        },
        {
          label: "Unpaid Players",
          value: String(overview.metrics.unpaidPlayers),
          detail: "Latest balance still outstanding"
        }
      ]
    : [];

  return (
    <div className="space-y-8">
      <SectionHeader
        description="Monitor platform health, lead flow, subscriptions, and staff activity from one command surface."
        eyebrow="Admin Overview"
        title="Control Center"
      />

      {error ? (
        <Card className="border-brand-orange/30 p-5 text-brand-orange">{error}</Card>
      ) : null}

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {metrics.length > 0
          ? metrics.map((metric) => (
              <DashboardCard
                detail={metric.detail}
                key={metric.label}
                label={metric.label}
                value={metric.value}
              />
            ))
          : Array.from({ length: 4 }).map((_, index) => (
              <Card className="p-5" key={index}>
                <div className="text-sm font-semibold text-surface-muted">Loading...</div>
                <div className="mt-3 text-2xl font-black text-white">--</div>
              </Card>
            ))}
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <Card className="p-5">
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl">Recent Leads</h2>
              <p className="mt-1 text-sm">Latest inbound coaching requests.</p>
            </div>
            <a
              className="text-sm font-bold text-brand-orange hover:text-brand-orange-soft"
              href="/dashboard/admin/leads"
            >
              View all
            </a>
          </div>
          <div className="space-y-3">
            {overview?.recentLeads.length ? (
              overview.recentLeads.map((lead) => (
                <div className="rounded-md border border-white/10 bg-white/[0.03] p-4" key={lead.id}>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="font-bold text-white">{lead.name}</div>
                      <p className="mt-1 text-sm">{lead.selectedService}</p>
                    </div>
                    <StatusBadge status={lead.status} />
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-md border border-white/10 bg-white/[0.03] p-4 text-sm text-white/60">
                No leads yet.
              </div>
            )}
          </div>
        </Card>

        <Card className="p-5">
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl">Recent Activity</h2>
              <p className="mt-1 text-sm">Current platform access snapshot.</p>
            </div>
            <a
              className="text-sm font-bold text-brand-orange hover:text-brand-orange-soft"
              href="/dashboard/admin/activity"
            >
              View logs
            </a>
          </div>
          <div className="space-y-3">
            {overview?.recentActivity.length ? (
              overview.recentActivity.map((activity) => (
                <div className="rounded-md border border-white/10 bg-white/[0.03] p-4" key={activity.id}>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="font-bold text-white">{activity.userName}</div>
                      <p className="mt-1 text-sm">
                        {activity.role} login at {formatDisplayDate(activity.loginTime)}
                      </p>
                    </div>
                    <StatusBadge status={activity.status} />
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-md border border-white/10 bg-white/[0.03] p-4 text-sm text-white/60">
                No activity sessions recorded yet.
              </div>
            )}
          </div>
        </Card>
      </section>
    </div>
  );
}
