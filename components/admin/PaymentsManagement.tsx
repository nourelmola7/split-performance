"use client";

import { useEffect, useMemo, useState } from "react";

import { InvoiceCard } from "@/components/admin/InvoiceCard";
import { Modal } from "@/components/admin/Modal";
import { PaymentModal } from "@/components/admin/PaymentModal";
import { PaymentTable } from "@/components/admin/PaymentTable";
import { SearchInput } from "@/components/admin/SearchInput";
import { SectionHeader } from "@/components/admin/SectionHeader";
import { SelectField } from "@/components/admin/SelectField";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { createPayment, getPayments, getPlayers } from "@/lib/admin/api";
import { getPlayerName } from "@/lib/admin/financials";
import type { AdminPayment, AdminPlayer, PaymentDraft, PaymentType } from "@/lib/admin/types";

type SortDirection = "DESC" | "ASC";

export function PaymentsManagement() {
  const [payments, setPayments] = useState<AdminPayment[]>([]);
  const [players, setPlayers] = useState<AdminPlayer[]>([]);
  const [query, setQuery] = useState("");
  const [paymentTypeFilter, setPaymentTypeFilter] = useState<PaymentType | "ALL">("ALL");
  const [sortDirection, setSortDirection] = useState<SortDirection>("DESC");
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<AdminPayment | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function loadData() {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const [nextPayments, nextPlayers] = await Promise.all([getPayments(), getPlayers()]);
      setPayments(nextPayments);
      setPlayers(nextPlayers);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to load payments");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    let isMounted = true;

    async function hydrateData() {
      try {
        const [nextPayments, nextPlayers] = await Promise.all([getPayments(), getPlayers()]);

        if (!isMounted) {
          return;
        }

        setPayments(nextPayments);
        setPlayers(nextPlayers);
      } catch (error) {
        if (!isMounted) {
          return;
        }

        setErrorMessage(error instanceof Error ? error.message : "Unable to load payments");
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void hydrateData();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredPayments = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return payments
      .filter((payment) => {
        const playerName = getPlayerName(players, payment.playerId).toLowerCase();
        const matchesQuery = playerName.includes(normalizedQuery);
        const matchesType =
          paymentTypeFilter === "ALL" || payment.paymentType === paymentTypeFilter;

        return matchesQuery && matchesType;
      })
      .sort((a, b) => {
        const timeA = new Date(a.date).getTime();
        const timeB = new Date(b.date).getTime();

        return sortDirection === "DESC" ? timeB - timeA : timeA - timeB;
      });
  }, [paymentTypeFilter, payments, players, query, sortDirection]);

  async function handleCreatePayment(draft: PaymentDraft) {
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const payment = await createPayment(draft);
      setPayments((currentPayments) => [payment, ...currentPayments]);
      setPaymentModalOpen(false);
      setSelectedInvoice(payment);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to create payment");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-8">
      <SectionHeader
        actions={<Button onClick={() => setPaymentModalOpen(true)}>Add Payment</Button>}
        description="Record payment history, track remaining balances, and preview invoices for players."
        eyebrow="Admin"
        title="Payments"
      />

      {errorMessage ? (
        <Card className="border-brand-orange/30 p-4 text-sm text-brand-orange">
          {errorMessage}
        </Card>
      ) : null}

      <Card className="p-4">
        <div className="grid gap-4 lg:grid-cols-[1fr_14rem_14rem]">
          <SearchInput
            onChange={setQuery}
            placeholder="Search by player name"
            value={query}
          />
          <SelectField
            id="payment-type-filter"
            label="Payment Type"
            onChange={(event) => setPaymentTypeFilter(event.target.value as PaymentType | "ALL")}
            options={[
              { label: "All", value: "ALL" },
              { label: "Full", value: "FULL" },
              { label: "Partial", value: "PARTIAL" }
            ]}
            value={paymentTypeFilter}
          />
          <SelectField
            id="payment-date-sort"
            label="Sort Date"
            onChange={(event) => setSortDirection(event.target.value as SortDirection)}
            options={[
              { label: "Newest first", value: "DESC" },
              { label: "Oldest first", value: "ASC" }
            ]}
            value={sortDirection}
          />
        </div>
      </Card>

      {isLoading ? (
        <Card className="p-6 text-sm text-surface-muted">Loading payment history...</Card>
      ) : (
        <PaymentTable
          onViewInvoice={setSelectedInvoice}
          payments={filteredPayments}
          players={players}
        />
      )}

      <PaymentModal
        isOpen={paymentModalOpen}
        isSubmitting={isSubmitting}
        onClose={() => setPaymentModalOpen(false)}
        onSubmit={(draft) => void handleCreatePayment(draft)}
        payments={payments}
        players={players}
      />

      <Modal
        description="Invoice preview reflects the live payment record."
        isOpen={selectedInvoice !== null}
        onClose={() => setSelectedInvoice(null)}
        title="Invoice Preview"
      >
        {selectedInvoice ? (
          <InvoiceCard
            payment={selectedInvoice}
            playerName={getPlayerName(players, selectedInvoice.playerId)}
          />
        ) : null}
      </Modal>
    </div>
  );
}
