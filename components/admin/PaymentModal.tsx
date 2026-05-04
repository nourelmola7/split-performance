"use client";

import { useMemo, useState, type FormEvent } from "react";

import { Modal } from "@/components/admin/Modal";
import { SelectField } from "@/components/admin/SelectField";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { getRemainingBalance } from "@/lib/admin/financials";
import { formatCurrency } from "@/lib/admin/formatters";
import type { AdminPayment, AdminPlayer, PaymentDraft, PaymentType } from "@/lib/admin/types";

type PaymentModalProps = {
  isOpen: boolean;
  isSubmitting?: boolean;
  onClose: () => void;
  onSubmit: (draft: PaymentDraft) => void;
  payments: AdminPayment[];
  players: AdminPlayer[];
};

export function PaymentModal({
  isOpen,
  isSubmitting = false,
  onClose,
  onSubmit,
  payments,
  players
}: PaymentModalProps) {
  const defaultPlayerId = players[0]?.id ?? "";
  const [playerId, setPlayerId] = useState(defaultPlayerId);
  const [amountPaid, setAmountPaid] = useState("");
  const [paymentType, setPaymentType] = useState<PaymentType>("FULL");
  const [remainingAmount, setRemainingAmount] = useState("0");
  const [notes, setNotes] = useState("");
  const effectivePlayerId = playerId || defaultPlayerId;

  const selectedPlayerBalance = useMemo(
    () => getRemainingBalance(payments, effectivePlayerId),
    [effectivePlayerId, payments]
  );

  function handlePaymentTypeChange(value: PaymentType) {
    setPaymentType(value);
    if (value === "FULL") {
      setRemainingAmount("0");
    }
  }

  function resetForm() {
    setPlayerId(players[0]?.id ?? "");
    setAmountPaid("");
    setPaymentType("FULL");
    setRemainingAmount("0");
    setNotes("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    onSubmit({
      amountPaid: Number(amountPaid),
      notes: notes.trim() || undefined,
      paymentType,
      playerId: effectivePlayerId,
      remainingAmount: paymentType === "FULL" ? 0 : Number(remainingAmount)
    });

    resetForm();
  }

  function handleClose() {
    resetForm();
    onClose();
  }

  return (
    <Modal
      description="Create a new payment history record. Existing payments are preserved."
      isOpen={isOpen}
      onClose={handleClose}
      title="Add Payment"
    >
      <form className="grid gap-4" onSubmit={handleSubmit}>
        <SelectField
          id="payment-player"
          label="Player"
          onChange={(event) => setPlayerId(event.target.value)}
          options={players.map((player) => ({ label: player.name, value: player.id }))}
          required
          value={effectivePlayerId}
        />
        <div className="rounded-md border border-white/10 bg-white/[0.03] p-4 text-sm text-surface-muted">
          Current remaining balance:{" "}
          <span className="font-black text-white">{formatCurrency(selectedPlayerBalance)}</span>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Input
            id="payment-amount"
            label="Amount"
            min="0"
            onChange={(event) => setAmountPaid(event.target.value)}
            placeholder="0.00"
            required
            step="0.01"
            type="number"
            value={amountPaid}
          />
          <SelectField
            id="payment-type"
            label="Payment Type"
            onChange={(event) => handlePaymentTypeChange(event.target.value as PaymentType)}
            options={[
              { label: "Full", value: "FULL" },
              { label: "Partial", value: "PARTIAL" }
            ]}
            value={paymentType}
          />
          <Input
            disabled={paymentType === "FULL"}
            id="payment-remaining"
            label="Remaining Amount"
            min="0"
            onChange={(event) => setRemainingAmount(event.target.value)}
            placeholder="0.00"
            step="0.01"
            type="number"
            value={remainingAmount}
          />
          <Input
            id="payment-notes"
            label="Notes"
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Optional payment note"
            type="text"
            value={notes}
          />
        </div>
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button onClick={handleClose} type="button" variant="secondary">
            Cancel
          </Button>
          <Button disabled={isSubmitting || !effectivePlayerId} type="submit">
            {isSubmitting ? "Saving..." : "Create Payment"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
