"use client";

import { DataTable, type DataTableColumn } from "@/components/admin/DataTable";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Button } from "@/components/ui/Button";
import { getPlayerName } from "@/lib/admin/financials";
import { formatDisplayDate, isRenewalSoon } from "@/lib/admin/formatters";
import type {
  AdminPlayer,
  AdminSubscription,
  SubscriptionStatus
} from "@/lib/admin/types";

type SubscriptionTableProps = {
  onUpdateStatus: (subscriptionId: string, status: SubscriptionStatus) => void;
  players: AdminPlayer[];
  subscriptions: AdminSubscription[];
};

export function SubscriptionTable({
  onUpdateStatus,
  players,
  subscriptions
}: SubscriptionTableProps) {
  const columns: Array<DataTableColumn<AdminSubscription>> = [
    {
      header: "Player Name",
      cell: (subscription) => (
        <div>
          <div className="font-bold text-white">{getPlayerName(players, subscription.playerId)}</div>
          {subscription.status === "EXPIRED" ? (
            <div className="mt-1 text-xs font-bold text-brand-orange">Expired subscription</div>
          ) : null}
        </div>
      )
    },
    { header: "Type", cell: (subscription) => subscription.subscriptionType },
    {
      header: "Total",
      cell: (subscription) =>
        subscription.subscriptionType === "MONTHS"
          ? `${subscription.totalMonths ?? 0} months`
          : `${subscription.totalSessions ?? 0} sessions`
    },
    {
      header: "Next Renewal",
      cell: (subscription) => (
        <div>
          <div>{formatDisplayDate(subscription.nextRenewalDate)}</div>
          {subscription.status === "ACTIVE" && isRenewalSoon(subscription.nextRenewalDate) ? (
            <div className="mt-1 text-xs font-black text-brand-orange">Renewal soon</div>
          ) : null}
        </div>
      )
    },
    { header: "Status", cell: (subscription) => <StatusBadge status={subscription.status} /> },
    {
      header: "Manual Update",
      className: "w-48",
      cell: (subscription) => (
        <div className="flex flex-wrap gap-2">
          <Button
            onClick={() =>
              onUpdateStatus(
                subscription.id,
                subscription.status === "ACTIVE" ? "EXPIRED" : "ACTIVE"
              )
            }
            type="button"
            variant="secondary"
          >
            Mark {subscription.status === "ACTIVE" ? "Expired" : "Active"}
          </Button>
        </div>
      )
    }
  ];

  return (
    <DataTable
      columns={columns}
      data={subscriptions}
      getRowClassName={(subscription) =>
        subscription.status === "EXPIRED" ? "bg-brand-orange/5" : null
      }
    />
  );
}
