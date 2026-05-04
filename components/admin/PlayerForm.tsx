"use client";

import { useState, type FormEvent } from "react";

import { SelectField } from "@/components/admin/SelectField";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { PaymentType, PlayerStatus, SubscriptionType } from "@/lib/admin/types";

type PlayerFormMode = "create" | "edit";

export type PlayerFormValues = {
  amountPaid?: number;
  name: string;
  nextRenewalDate?: string;
  password?: string;
  paymentType?: PaymentType;
  remainingAmount?: number;
  service: string;
  status: PlayerStatus;
  subscriptionType?: SubscriptionType;
  totalUnits?: number;
  username: string;
};

type PlayerFormProps = {
  initialValues?: Partial<PlayerFormValues>;
  isSubmitting?: boolean;
  mode?: PlayerFormMode;
  onCancel: () => void;
  onSubmit: (values: PlayerFormValues) => void;
  submitLabel?: string;
};

const serviceOptions = [
  "Strength & Conditioning",
  "Functional Training",
  "Rehabilitation",
  "Nutrition",
  "Physiotherapy",
  "Mental Training"
].map((service) => ({ label: service, value: service }));

const subscriptionOptions = [
  { label: "Months", value: "MONTHS" },
  { label: "Sessions", value: "SESSIONS" }
] as const;

const statusOptions = [
  { label: "Active", value: "ACTIVE" },
  { label: "Injured", value: "INJURED" },
  { label: "Off", value: "OFF" },
  { label: "Expired", value: "EXPIRED" }
] as const;

function parseOptionalNumber(value: string) {
  if (!value.trim()) {
    return undefined;
  }

  return Number(value);
}

export function PlayerForm({
  initialValues,
  isSubmitting = false,
  mode = "create",
  onCancel,
  onSubmit,
  submitLabel
}: PlayerFormProps) {
  const [name, setName] = useState(initialValues?.name ?? "");
  const [username, setUsername] = useState(initialValues?.username ?? "");
  const [password, setPassword] = useState("");
  const [service, setService] = useState(initialValues?.service ?? serviceOptions[0].value);
  const [subscriptionType, setSubscriptionType] = useState<SubscriptionType>(
    initialValues?.subscriptionType ?? "MONTHS"
  );
  const [amountPaid, setAmountPaid] = useState(initialValues?.amountPaid?.toString() ?? "");
  const [paymentType, setPaymentType] = useState<PaymentType>(
    initialValues?.paymentType ?? "FULL"
  );
  const [remainingAmount, setRemainingAmount] = useState(
    initialValues?.remainingAmount?.toString() ?? "0"
  );
  const [totalUnits, setTotalUnits] = useState(initialValues?.totalUnits?.toString() ?? "");
  const [nextRenewalDate, setNextRenewalDate] = useState(initialValues?.nextRenewalDate ?? "");
  const [status, setStatus] = useState<PlayerStatus>(initialValues?.status ?? "ACTIVE");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    onSubmit({
      amountPaid: mode === "create" ? parseOptionalNumber(amountPaid) : undefined,
      name: name.trim(),
      nextRenewalDate: nextRenewalDate || undefined,
      password: mode === "create" ? password : undefined,
      paymentType: mode === "create" ? paymentType : undefined,
      remainingAmount: mode === "create" ? parseOptionalNumber(remainingAmount) : undefined,
      service,
      status,
      subscriptionType,
      totalUnits: parseOptionalNumber(totalUnits),
      username: username.trim()
    });
  }

  return (
    <form className="grid gap-4" onSubmit={handleSubmit}>
      <div className="grid gap-4 md:grid-cols-2">
        <Input
          id="player-name"
          label="Name"
          onChange={(event) => setName(event.target.value)}
          placeholder="Player name"
          required
          value={name}
        />
        <Input
          id="player-username"
          label="Username"
          onChange={(event) => setUsername(event.target.value)}
          placeholder="player.username"
          required
          value={username}
        />
        {mode === "create" ? (
          <Input
            id="player-password"
            label="Password"
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Temporary password"
            required
            type="password"
            value={password}
          />
        ) : null}
        <SelectField
          id="player-service"
          label="Selected Service"
          onChange={(event) => setService(event.target.value)}
          options={serviceOptions}
          value={service}
        />
        <SelectField
          id="player-subscription"
          label="Subscription Type"
          onChange={(event) => setSubscriptionType(event.target.value as SubscriptionType)}
          options={[...subscriptionOptions]}
          value={subscriptionType}
        />
        <Input
          id="player-count"
          label={subscriptionType === "MONTHS" ? "Total Months" : "Total Sessions"}
          min="1"
          onChange={(event) => setTotalUnits(event.target.value)}
          placeholder={subscriptionType === "MONTHS" ? "3" : "12"}
          type="number"
          value={totalUnits}
        />
        <Input
          id="player-renewal"
          label="Next Renewal / Payment Date"
          onChange={(event) => setNextRenewalDate(event.target.value)}
          type="date"
          value={nextRenewalDate}
        />
        <SelectField
          id="player-status"
          label="Status"
          onChange={(event) => setStatus(event.target.value as PlayerStatus)}
          options={[...statusOptions]}
          value={status}
        />
        {mode === "create" ? (
          <>
            <Input
              id="player-paid"
              label="Paid Amount"
              min="0"
              onChange={(event) => setAmountPaid(event.target.value)}
              placeholder="0.00"
              step="0.01"
              type="number"
              value={amountPaid}
            />
            <SelectField
              id="player-payment-type"
              label="Payment"
              onChange={(event) => setPaymentType(event.target.value as PaymentType)}
              options={[
                { label: "Full payment", value: "FULL" },
                { label: "Partial payment", value: "PARTIAL" }
              ]}
              value={paymentType}
            />
            <Input
              disabled={paymentType === "FULL"}
              id="player-remaining"
              label="Remaining Amount"
              min="0"
              onChange={(event) => setRemainingAmount(event.target.value)}
              placeholder="0.00"
              step="0.01"
              type="number"
              value={remainingAmount}
            />
          </>
        ) : null}
      </div>
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button disabled={isSubmitting} onClick={onCancel} type="button" variant="secondary">
          Cancel
        </Button>
        <Button disabled={isSubmitting} type="submit">
          {isSubmitting ? "Saving..." : submitLabel ?? (mode === "create" ? "Create Player" : "Save Changes")}
        </Button>
      </div>
    </form>
  );
}
