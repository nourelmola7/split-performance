import { DataTable, type DataTableColumn } from "@/components/admin/DataTable";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Card } from "@/components/ui/Card";
import {
  getPlayerPayments,
  getPlayerSubscription,
  getRemainingBalance
} from "@/lib/admin/financials";
import { formatCurrency, formatDisplayDate, isRenewalSoon } from "@/lib/admin/formatters";
import type { AdminPayment, AdminPlayer, AdminSubscription } from "@/lib/admin/types";

type PlayerFinancialProfileProps = {
  payments: AdminPayment[];
  player: AdminPlayer;
  subscriptions: AdminSubscription[];
};

export function PlayerFinancialProfile({
  payments,
  player,
  subscriptions
}: PlayerFinancialProfileProps) {
  const paymentHistory = getPlayerPayments(payments, player.id);
  const currentSubscription = getPlayerSubscription(subscriptions, player.id);
  const remainingBalance = getRemainingBalance(payments, player.id);

  const paymentColumns: Array<DataTableColumn<AdminPayment>> = [
    { header: "Invoice ID", cell: (payment) => payment.invoiceId },
    { header: "Amount", cell: (payment) => formatCurrency(payment.amountPaid) },
    {
      header: "Type",
      cell: (payment) => <StatusBadge status={payment.paymentType === "FULL" ? "PAID" : "PARTIAL"} />
    },
    { header: "Remaining", cell: (payment) => formatCurrency(payment.remainingAmount) },
    { header: "Date", cell: (payment) => formatDisplayDate(payment.date) }
  ];

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="p-4">
          <div className="text-xs font-black uppercase text-surface-muted">Player</div>
          <div className="mt-2 text-xl font-black text-white">{player.name}</div>
          <p className="mt-1 text-sm">@{player.username}</p>
        </Card>
        <Card className="p-4">
          <div className="text-xs font-black uppercase text-surface-muted">Remaining Balance</div>
          <div className="mt-2 text-xl font-black text-white">{formatCurrency(remainingBalance)}</div>
        </Card>
        <Card className="p-4">
          <div className="text-xs font-black uppercase text-surface-muted">Current Subscription</div>
          {currentSubscription ? (
            <div className="mt-2 space-y-2">
              <StatusBadge status={currentSubscription.status} />
              <p className="text-sm">
                {currentSubscription.subscriptionType} -{" "}
                {currentSubscription.subscriptionType === "MONTHS"
                  ? `${currentSubscription.totalMonths ?? 0} months`
                  : `${currentSubscription.totalSessions ?? 0} sessions`}
              </p>
              <p className="text-sm">
                Renewal {formatDisplayDate(currentSubscription.nextRenewalDate)}
              </p>
              {currentSubscription.status === "ACTIVE" &&
              isRenewalSoon(currentSubscription.nextRenewalDate) ? (
                <p className="text-xs font-black text-brand-orange">Renewal soon</p>
              ) : null}
            </div>
          ) : (
            <p className="mt-2 text-sm">No subscription record.</p>
          )}
        </Card>
      </div>

      <section className="space-y-3">
        <h3 className="text-2xl">Payment History</h3>
        <DataTable columns={paymentColumns} data={paymentHistory} />
      </section>
    </div>
  );
}
