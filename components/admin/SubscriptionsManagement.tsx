"use client";

import { useEffect, useMemo, useState } from "react";

import { SearchInput } from "@/components/admin/SearchInput";
import { SectionHeader } from "@/components/admin/SectionHeader";
import { SelectField } from "@/components/admin/SelectField";
import { SubscriptionTable } from "@/components/admin/SubscriptionTable";
import { Card } from "@/components/ui/Card";
import { getPlayerName } from "@/lib/admin/financials";
import { isRenewalSoon } from "@/lib/admin/formatters";
import {
  getPlayers,
  getSubscriptions,
  updateSubscriptionStatus
} from "@/lib/admin/api";
import type {
  AdminPlayer,
  AdminSubscription,
  SubscriptionStatus,
  SubscriptionType
} from "@/lib/admin/types";

export function SubscriptionsManagement() {
  const [players, setPlayers] = useState<AdminPlayer[]>([]);
  const [subscriptions, setSubscriptions] = useState<AdminSubscription[]>([]);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<SubscriptionStatus | "ALL">("ALL");
  const [typeFilter, setTypeFilter] = useState<SubscriptionType | "ALL">("ALL");
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function loadData() {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const [nextPlayers, nextSubscriptions] = await Promise.all([
        getPlayers(),
        getSubscriptions()
      ]);

      setPlayers(nextPlayers);
      setSubscriptions(nextSubscriptions);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to load subscriptions");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    let isMounted = true;

    async function hydrateData() {
      try {
        const [nextPlayers, nextSubscriptions] = await Promise.all([
          getPlayers(),
          getSubscriptions()
        ]);

        if (!isMounted) {
          return;
        }

        setPlayers(nextPlayers);
        setSubscriptions(nextSubscriptions);
      } catch (error) {
        if (!isMounted) {
          return;
        }

        setErrorMessage(error instanceof Error ? error.message : "Unable to load subscriptions");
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

  const expiredCount = subscriptions.filter(
    (subscription) => subscription.status === "EXPIRED"
  ).length;
  const renewalSoonCount = subscriptions.filter(
    (subscription) =>
      subscription.status === "ACTIVE" && isRenewalSoon(subscription.nextRenewalDate)
  ).length;

  const filteredSubscriptions = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return subscriptions.filter((subscription) => {
      const playerName = getPlayerName(players, subscription.playerId).toLowerCase();
      const matchesQuery = playerName.includes(normalizedQuery);
      const matchesStatus =
        statusFilter === "ALL" || subscription.status === statusFilter;
      const matchesType =
        typeFilter === "ALL" || subscription.subscriptionType === typeFilter;

      return matchesQuery && matchesStatus && matchesType;
    });
  }, [players, query, statusFilter, subscriptions, typeFilter]);

  async function handleUpdateSubscriptionStatus(
    subscriptionId: string,
    status: SubscriptionStatus
  ) {
    try {
      const updatedSubscription = await updateSubscriptionStatus(subscriptionId, status);
      setSubscriptions((currentSubscriptions) =>
        currentSubscriptions.map((subscription) =>
          subscription.id === subscriptionId ? updatedSubscription : subscription
        )
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to update subscription"
      );
    }
  }

  return (
    <div className="space-y-8">
      <SectionHeader
        description="Monitor renewal risk, expired access, and subscription volume across player accounts."
        eyebrow="Admin"
        title="Subscriptions"
      />

      {errorMessage ? (
        <Card className="border-brand-orange/30 p-4 text-sm text-brand-orange">
          {errorMessage}
        </Card>
      ) : null}

      <section className="grid gap-4 md:grid-cols-2">
        <Card className="border-brand-orange/30 p-5">
          <div className="text-sm font-semibold text-surface-muted">Expired Subscriptions</div>
          <div className="mt-3 text-4xl font-black text-brand-orange">{expiredCount}</div>
          <p className="mt-3 text-sm">Rows with expired access are highlighted.</p>
        </Card>
        <Card className="p-5">
          <div className="text-sm font-semibold text-surface-muted">Renewal Soon</div>
          <div className="mt-3 text-4xl font-black text-white">{renewalSoonCount}</div>
          <p className="mt-3 text-sm">Active subscriptions renewing within the next 10 days.</p>
        </Card>
      </section>

      <Card className="p-4">
        <div className="grid gap-4 lg:grid-cols-[1fr_14rem_14rem]">
          <SearchInput
            onChange={setQuery}
            placeholder="Search by player name"
            value={query}
          />
          <SelectField
            id="subscription-status-filter"
            label="Status"
            onChange={(event) =>
              setStatusFilter(event.target.value as SubscriptionStatus | "ALL")
            }
            options={[
              { label: "All", value: "ALL" },
              { label: "Active", value: "ACTIVE" },
              { label: "Expired", value: "EXPIRED" }
            ]}
            value={statusFilter}
          />
          <SelectField
            id="subscription-type-filter"
            label="Type"
            onChange={(event) => setTypeFilter(event.target.value as SubscriptionType | "ALL")}
            options={[
              { label: "All", value: "ALL" },
              { label: "Months", value: "MONTHS" },
              { label: "Sessions", value: "SESSIONS" }
            ]}
            value={typeFilter}
          />
        </div>
      </Card>

      {isLoading ? (
        <Card className="p-6 text-sm text-surface-muted">Loading subscriptions...</Card>
      ) : (
        <SubscriptionTable
          onUpdateStatus={(subscriptionId, status) =>
            void handleUpdateSubscriptionStatus(subscriptionId, status)
          }
          players={players}
          subscriptions={filteredSubscriptions}
        />
      )}
    </div>
  );
}
