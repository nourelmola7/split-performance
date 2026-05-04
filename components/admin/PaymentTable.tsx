"use client";

import { DataTable, type DataTableColumn } from "@/components/admin/DataTable";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Button } from "@/components/ui/Button";
import { getPlayerName } from "@/lib/admin/financials";
import { formatCurrency, formatDisplayDate } from "@/lib/admin/formatters";
import type { AdminPayment, AdminPlayer } from "@/lib/admin/types";

type PaymentTableProps = {
  onViewInvoice: (payment: AdminPayment) => void;
  payments: AdminPayment[];
  players: AdminPlayer[];
};

export function PaymentTable({ onViewInvoice, payments, players }: PaymentTableProps) {
  const columns: Array<DataTableColumn<AdminPayment>> = [
    {
      header: "Player Name",
      cell: (payment) => <div className="font-bold text-white">{getPlayerName(players, payment.playerId)}</div>
    },
    { header: "Amount Paid", cell: (payment) => formatCurrency(payment.amountPaid) },
    {
      header: "Payment Type",
      cell: (payment) => <StatusBadge status={payment.paymentType === "FULL" ? "PAID" : "PARTIAL"} />
    },
    { header: "Remaining", cell: (payment) => formatCurrency(payment.remainingAmount) },
    { header: "Invoice ID", cell: (payment) => payment.invoiceId },
    { header: "Date", cell: (payment) => formatDisplayDate(payment.date) },
    {
      header: "Actions",
      className: "w-40",
      cell: (payment) => (
        <Button onClick={() => onViewInvoice(payment)} type="button" variant="secondary">
          View Invoice
        </Button>
      )
    }
  ];

  return <DataTable columns={columns} data={payments} />;
}
