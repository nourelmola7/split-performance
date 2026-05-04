"use client";

import { useRef, useState } from "react";

import { BrandLogo } from "@/components/layout/BrandLogo";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { AdminPayment } from "@/lib/admin/types";
import { formatCurrency, formatDisplayDate } from "@/lib/admin/formatters";
import { exportElementToPdf } from "@/lib/utils/export-to-pdf";

type InvoiceCardProps = {
  payment: AdminPayment;
  playerName: string;
};

export function InvoiceCard({ payment, playerName }: InvoiceCardProps) {
  const invoiceRef = useRef<HTMLDivElement>(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  async function handleDownloadPdf() {
    if (!invoiceRef.current || isGeneratingPdf) {
      return;
    }

    setIsGeneratingPdf(true);

    try {
      await exportElementToPdf({
        element: invoiceRef.current,
        fileName: `invoice-${payment.invoiceId}.pdf`
      });
    } finally {
      setIsGeneratingPdf(false);
    }
  }

  return (
    <Card className="overflow-hidden">
      <div ref={invoiceRef}>
        <div className="border-b border-white/10 bg-surface-ink p-5">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <BrandLogo size="sm" />
              <div>
                <div className="text-xs font-black uppercase text-brand-orange">Split Performance</div>
                <h2 className="mt-1 text-2xl">Invoice</h2>
              </div>
            </div>
            <div className="rounded-md border border-brand-orange/30 bg-brand-orange/10 px-4 py-3 text-sm font-black text-brand-orange">
              {payment.invoiceId}
            </div>
          </div>
        </div>

        <div className="grid gap-4 p-5 sm:grid-cols-2">
          {[
            ["Player", playerName],
            ["Payment Date", formatDisplayDate(payment.date)],
            ["Amount Paid", formatCurrency(payment.amountPaid)],
            ["Remaining Amount", formatCurrency(payment.remainingAmount)]
          ].map(([label, value]) => (
            <div className="rounded-md border border-white/10 bg-white/[0.03] p-4" key={label}>
              <div className="text-xs font-black uppercase text-surface-muted">{label}</div>
              <div className="mt-2 text-lg font-black text-white">{value}</div>
            </div>
          ))}

          {payment.notes ? (
            <div className="rounded-md border border-white/10 bg-white/[0.03] p-4 sm:col-span-2">
              <div className="text-xs font-black uppercase text-surface-muted">Notes</div>
              <p className="mt-2 text-sm">{payment.notes}</p>
            </div>
          ) : null}
        </div>
      </div>

      <div className="flex flex-col gap-3 border-t border-white/10 p-5 sm:flex-row sm:justify-end">
        <Button
          disabled={isGeneratingPdf}
          onClick={handleDownloadPdf}
          type="button"
          variant="secondary"
        >
          {isGeneratingPdf ? "Generating PDF..." : "Download PDF"}
        </Button>
      </div>
    </Card>
  );
}
