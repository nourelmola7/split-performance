"use client";

import { useEffect, useMemo, useState } from "react";

import { CoachForm, type CoachFormValues } from "@/components/admin/CoachForm";
import { DataTable, type DataTableColumn } from "@/components/admin/DataTable";
import { Modal } from "@/components/admin/Modal";
import { PlayerFinancialProfile } from "@/components/admin/PlayerFinancialProfile";
import { PlayerForm, type PlayerFormValues } from "@/components/admin/PlayerForm";
import { SearchInput } from "@/components/admin/SearchInput";
import { SectionHeader } from "@/components/admin/SectionHeader";
import { SelectField } from "@/components/admin/SelectField";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import {
  createCoach,
  createPlayer,
  deleteUser,
  getCoaches,
  getPayments,
  getPlayers,
  getSubscriptions,
  resetUserPassword,
  updateCoach,
  updatePlayer
} from "@/lib/admin/api";
import type {
  AdminCoach,
  AdminPayment,
  AdminPlayer,
  AdminSubscription,
  PlayerStatus
} from "@/lib/admin/types";

const playerStatuses: Array<PlayerStatus | "ALL"> = ["ALL", "ACTIVE", "INJURED", "OFF", "EXPIRED"];

type PlayerModalState =
  | { mode: "create"; player: null }
  | { mode: "edit"; player: AdminPlayer };

type CoachModalState =
  | { mode: "create"; coach: null }
  | { mode: "edit"; coach: AdminCoach };

type ResetTarget =
  | {
      id: string;
      label: string;
    }
  | null;

type DeleteTarget =
  | {
      id: string;
      label: string;
    }
  | null;

function buildPlayerPayload(values: PlayerFormValues) {
  return {
    name: values.name,
    nextRenewalDate: values.nextRenewalDate,
    service: values.service,
    status: values.status,
    subscriptionType: values.nextRenewalDate ? values.subscriptionType : undefined,
    totalMonths:
      values.nextRenewalDate && values.subscriptionType === "MONTHS"
        ? values.totalUnits
        : undefined,
    totalSessions:
      values.nextRenewalDate && values.subscriptionType === "SESSIONS"
        ? values.totalUnits
        : undefined,
    username: values.username
  };
}

function getPlayerColumns(handlers: {
  onDelete: (player: AdminPlayer) => void;
  onEdit: (player: AdminPlayer) => void;
  onResetPassword: (player: AdminPlayer) => void;
  onView: (player: AdminPlayer) => void;
}): Array<DataTableColumn<AdminPlayer>> {
  return [
    {
      header: "Name",
      cell: (player) => (
        <div>
          <div className="font-bold text-white">{player.name}</div>
          <div className="mt-1 text-xs text-surface-muted">@{player.username}</div>
        </div>
      )
    },
    { header: "Service", cell: (player) => player.service },
    { header: "Subscription", cell: (player) => player.subscriptionType ?? "Unassigned" },
    { header: "Payment", cell: (player) => <StatusBadge status={player.paymentStatus} /> },
    { header: "Next Renewal", cell: (player) => player.nextRenewalDate ?? "-" },
    { header: "Status", cell: (player) => <StatusBadge status={player.status} /> },
    {
      header: "Actions",
      className: "w-72",
      cell: (player) => (
        <div className="flex flex-wrap gap-2">
          <button
            className="rounded-md border border-white/10 px-2.5 py-1.5 text-xs font-bold text-surface-muted transition hover:border-brand-orange/60 hover:text-white"
            onClick={() => handlers.onView(player)}
            type="button"
          >
            View
          </button>
          <button
            className="rounded-md border border-white/10 px-2.5 py-1.5 text-xs font-bold text-surface-muted transition hover:border-brand-orange/60 hover:text-white"
            onClick={() => handlers.onEdit(player)}
            type="button"
          >
            Edit
          </button>
          <button
            className="rounded-md border border-white/10 px-2.5 py-1.5 text-xs font-bold text-surface-muted transition hover:border-brand-orange/60 hover:text-white"
            onClick={() => handlers.onResetPassword(player)}
            type="button"
          >
            Reset Password
          </button>
          <button
            className="rounded-md border border-red-500/30 px-2.5 py-1.5 text-xs font-bold text-red-200 transition hover:border-red-400 hover:text-white"
            onClick={() => handlers.onDelete(player)}
            type="button"
          >
            Delete
          </button>
        </div>
      )
    }
  ];
}

function getCoachColumns(handlers: {
  onDelete: (coach: AdminCoach) => void;
  onEdit: (coach: AdminCoach) => void;
  onResetPassword: (coach: AdminCoach) => void;
  onView: (coach: AdminCoach) => void;
}): Array<DataTableColumn<AdminCoach>> {
  return [
    {
      header: "Name",
      cell: (coach) => (
        <div>
          <div className="font-bold text-white">{coach.name}</div>
          <div className="mt-1 text-xs text-surface-muted">
            {coach.assignedPlayersCount ?? 0} assigned players
          </div>
        </div>
      )
    },
    { header: "Username", cell: (coach) => `@${coach.username}` },
    {
      header: "Actions",
      className: "w-72",
      cell: (coach) => (
        <div className="flex flex-wrap gap-2">
          <button
            className="rounded-md border border-white/10 px-2.5 py-1.5 text-xs font-bold text-surface-muted transition hover:border-brand-orange/60 hover:text-white"
            onClick={() => handlers.onView(coach)}
            type="button"
          >
            View
          </button>
          <button
            className="rounded-md border border-white/10 px-2.5 py-1.5 text-xs font-bold text-surface-muted transition hover:border-brand-orange/60 hover:text-white"
            onClick={() => handlers.onEdit(coach)}
            type="button"
          >
            Edit
          </button>
          <button
            className="rounded-md border border-white/10 px-2.5 py-1.5 text-xs font-bold text-surface-muted transition hover:border-brand-orange/60 hover:text-white"
            onClick={() => handlers.onResetPassword(coach)}
            type="button"
          >
            Reset Password
          </button>
          <button
            className="rounded-md border border-red-500/30 px-2.5 py-1.5 text-xs font-bold text-red-200 transition hover:border-red-400 hover:text-white"
            onClick={() => handlers.onDelete(coach)}
            type="button"
          >
            Delete
          </button>
        </div>
      )
    }
  ];
}

export function UserManagement() {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<PlayerStatus | "ALL">("ALL");
  const [players, setPlayers] = useState<AdminPlayer[]>([]);
  const [coaches, setCoaches] = useState<AdminCoach[]>([]);
  const [payments, setPayments] = useState<AdminPayment[]>([]);
  const [subscriptions, setSubscriptions] = useState<AdminSubscription[]>([]);
  const [selectedPlayer, setSelectedPlayer] = useState<AdminPlayer | null>(null);
  const [selectedCoach, setSelectedCoach] = useState<AdminCoach | null>(null);
  const [playerModalState, setPlayerModalState] = useState<PlayerModalState | null>(null);
  const [coachModalState, setCoachModalState] = useState<CoachModalState | null>(null);
  const [resetTarget, setResetTarget] = useState<ResetTarget>(null);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget>(null);
  const [newPassword, setNewPassword] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function loadData() {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const [nextPlayers, nextCoaches, nextPayments, nextSubscriptions] = await Promise.all([
        getPlayers(),
        getCoaches(),
        getPayments(),
        getSubscriptions()
      ]);

      setPlayers(nextPlayers);
      setCoaches(nextCoaches);
      setPayments(nextPayments);
      setSubscriptions(nextSubscriptions);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to load users");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    let isMounted = true;

    async function hydrateData() {
      try {
        const [nextPlayers, nextCoaches, nextPayments, nextSubscriptions] = await Promise.all([
          getPlayers(),
          getCoaches(),
          getPayments(),
          getSubscriptions()
        ]);

        if (!isMounted) {
          return;
        }

        setPlayers(nextPlayers);
        setCoaches(nextCoaches);
        setPayments(nextPayments);
        setSubscriptions(nextSubscriptions);
      } catch (error) {
        if (!isMounted) {
          return;
        }

        setErrorMessage(error instanceof Error ? error.message : "Unable to load users");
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

  const filteredPlayers = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return players.filter((player) => {
      const matchesQuery = [player.name, player.username, player.service]
        .join(" ")
        .toLowerCase()
        .includes(normalizedQuery);
      const matchesStatus = statusFilter === "ALL" || player.status === statusFilter;

      return matchesQuery && matchesStatus;
    });
  }, [players, query, statusFilter]);

  const filteredCoaches = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return coaches.filter((coach) =>
      [coach.name, coach.username].join(" ").toLowerCase().includes(normalizedQuery)
    );
  }, [coaches, query]);

  async function handlePlayerSubmit(values: PlayerFormValues) {
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      if (playerModalState?.mode === "edit" && playerModalState.player) {
        await updatePlayer(playerModalState.player.id, buildPlayerPayload(values));
      } else {
        await createPlayer({
          ...buildPlayerPayload(values),
          amountPaid: values.amountPaid,
          password: values.password ?? "",
          paymentType: values.paymentType,
          remainingAmount: values.remainingAmount
        });
      }

      setPlayerModalState(null);
      await loadData();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to save player");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleCoachSubmit(values: CoachFormValues) {
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      if (coachModalState?.mode === "edit" && coachModalState.coach) {
        await updateCoach(coachModalState.coach.id, {
          name: values.name,
          username: values.username
        });
      } else {
        await createCoach({
          name: values.name,
          password: values.password ?? "",
          username: values.username
        });
      }

      setCoachModalState(null);
      await loadData();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to save coach");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleResetPassword() {
    if (!resetTarget || !newPassword.trim()) {
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      await resetUserPassword(resetTarget.id, newPassword.trim());
      setResetTarget(null);
      setNewPassword("");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to reset the password"
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDeleteUser() {
    if (!deleteTarget) {
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      await deleteUser(deleteTarget.id);
      setDeleteTarget(null);
      setSelectedPlayer((current) => (current?.id === deleteTarget.id ? null : current));
      setSelectedCoach((current) => (current?.id === deleteTarget.id ? null : current));
      await loadData();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to delete the user");
    } finally {
      setIsSubmitting(false);
    }
  }

  const playerColumns = useMemo(
    () =>
      getPlayerColumns({
        onDelete: (player) => setDeleteTarget({ id: player.id, label: player.name }),
        onEdit: (player) => setPlayerModalState({ mode: "edit", player }),
        onResetPassword: (player) =>
          setResetTarget({ id: player.id, label: `${player.name} (@${player.username})` }),
        onView: setSelectedPlayer
      }),
    []
  );

  const coachColumns = useMemo(
    () =>
      getCoachColumns({
        onDelete: (coach) => setDeleteTarget({ id: coach.id, label: coach.name }),
        onEdit: (coach) => setCoachModalState({ mode: "edit", coach }),
        onResetPassword: (coach) =>
          setResetTarget({ id: coach.id, label: `${coach.name} (@${coach.username})` }),
        onView: setSelectedCoach
      }),
    []
  );

  const editingPlayerSubscription =
    playerModalState?.mode === "edit" && playerModalState.player
      ? subscriptions.find((subscription) => subscription.playerId === playerModalState.player.id)
      : null;

  return (
    <div className="space-y-8">
      <SectionHeader
        actions={
          <>
            <Button onClick={() => setPlayerModalState({ mode: "create", player: null })}>
              Create Player
            </Button>
            <Button
              onClick={() => setCoachModalState({ mode: "create", coach: null })}
              variant="secondary"
            >
              Create Coach
            </Button>
          </>
        }
        description="Manage athletes, coaches, subscriptions, payment state, and account-level actions."
        eyebrow="Admin"
        title="User Management"
      />

      {errorMessage ? (
        <Card className="border-brand-orange/30 p-4 text-sm text-brand-orange">
          {errorMessage}
        </Card>
      ) : null}

      <Card className="p-4">
        <div className="grid gap-4 lg:grid-cols-[1fr_16rem]">
          <SearchInput onChange={setQuery} placeholder="Search users by name, username, or service" value={query} />
          <SelectField
            id="player-status-filter"
            label="Player Status"
            onChange={(event) => setStatusFilter(event.target.value as PlayerStatus | "ALL")}
            options={playerStatuses.map((status) => ({ label: status, value: status }))}
            value={statusFilter}
          />
        </div>
      </Card>

      <section className="space-y-4">
        <div>
          <h2 className="text-2xl">Players</h2>
          <p className="mt-1 text-sm">Player accounts with service, payment, and subscription state.</p>
        </div>
        {isLoading ? (
          <Card className="p-6 text-sm text-surface-muted">Loading player accounts...</Card>
        ) : (
          <DataTable columns={playerColumns} data={filteredPlayers} />
        )}
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-2xl">Coaches</h2>
          <p className="mt-1 text-sm">Coach accounts with account management actions.</p>
        </div>
        {isLoading ? (
          <Card className="p-6 text-sm text-surface-muted">Loading coach accounts...</Card>
        ) : (
          <DataTable columns={coachColumns} data={filteredCoaches} />
        )}
      </section>

      <Modal
        description={
          playerModalState?.mode === "edit"
            ? "Update the player account profile and subscription details."
            : "Create a player account and optionally capture the opening payment."
        }
        isOpen={playerModalState !== null}
        onClose={() => setPlayerModalState(null)}
        title={playerModalState?.mode === "edit" ? "Edit Player" : "Create Player"}
      >
        <PlayerForm
          key={
            playerModalState?.mode === "edit" && playerModalState.player
              ? playerModalState.player.id
              : "new-player"
          }
          initialValues={
            playerModalState?.mode === "edit" && playerModalState.player
              ? {
                  name: playerModalState.player.name,
                  nextRenewalDate: playerModalState.player.nextRenewalDate ?? undefined,
                  service: playerModalState.player.service,
                  status: playerModalState.player.status,
                  subscriptionType: playerModalState.player.subscriptionType ?? "MONTHS",
                  totalUnits:
                    editingPlayerSubscription?.totalMonths ??
                    editingPlayerSubscription?.totalSessions ??
                    undefined,
                  username: playerModalState.player.username
                }
              : undefined
          }
          isSubmitting={isSubmitting}
          mode={playerModalState?.mode ?? "create"}
          onCancel={() => setPlayerModalState(null)}
          onSubmit={(values) => void handlePlayerSubmit(values)}
        />
      </Modal>

      <Modal
        description={
          coachModalState?.mode === "edit"
            ? "Update the coach account details."
            : "Create a coach account shell for platform access."
        }
        isOpen={coachModalState !== null}
        onClose={() => setCoachModalState(null)}
        title={coachModalState?.mode === "edit" ? "Edit Coach" : "Create Coach"}
      >
        <CoachForm
          key={
            coachModalState?.mode === "edit" && coachModalState.coach
              ? coachModalState.coach.id
              : "new-coach"
          }
          initialValues={
            coachModalState?.mode === "edit" && coachModalState.coach
              ? {
                  name: coachModalState.coach.name,
                  username: coachModalState.coach.username
                }
              : undefined
          }
          isSubmitting={isSubmitting}
          mode={coachModalState?.mode ?? "create"}
          onCancel={() => setCoachModalState(null)}
          onSubmit={(values) => void handleCoachSubmit(values)}
        />
      </Modal>

      <Modal
        description="Live payment history and current subscription state for the selected player."
        isOpen={selectedPlayer !== null}
        onClose={() => setSelectedPlayer(null)}
        title={selectedPlayer ? `${selectedPlayer.name} Financial Profile` : "Financial Profile"}
      >
        {selectedPlayer ? (
          <PlayerFinancialProfile
            payments={payments}
            player={selectedPlayer}
            subscriptions={subscriptions}
          />
        ) : null}
      </Modal>

      <Modal
        description="Coach account summary."
        isOpen={selectedCoach !== null}
        onClose={() => setSelectedCoach(null)}
        title={selectedCoach ? `${selectedCoach.name} Profile` : "Coach Profile"}
      >
        {selectedCoach ? (
          <div className="grid gap-4 md:grid-cols-2">
            <Card className="p-4">
              <div className="text-xs font-black uppercase text-surface-muted">Coach</div>
              <div className="mt-2 text-xl font-black text-white">{selectedCoach.name}</div>
              <p className="mt-1 text-sm text-surface-muted">@{selectedCoach.username}</p>
            </Card>
            <Card className="p-4">
              <div className="text-xs font-black uppercase text-surface-muted">Assigned Players</div>
              <div className="mt-2 text-xl font-black text-white">
                {selectedCoach.assignedPlayersCount ?? 0}
              </div>
            </Card>
          </div>
        ) : null}
      </Modal>

      <Modal
        description={resetTarget ? `Set a new temporary password for ${resetTarget.label}.` : undefined}
        isOpen={resetTarget !== null}
        onClose={() => {
          setResetTarget(null);
          setNewPassword("");
        }}
        title="Reset Password"
      >
        <div className="grid gap-4">
          <Input
            id="reset-password"
            label="New Password"
            onChange={(event) => setNewPassword(event.target.value)}
            placeholder="Enter a new temporary password"
            type="password"
            value={newPassword}
          />
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button
              disabled={isSubmitting}
              onClick={() => {
                setResetTarget(null);
                setNewPassword("");
              }}
              type="button"
              variant="secondary"
            >
              Cancel
            </Button>
            <Button disabled={isSubmitting || !newPassword.trim()} onClick={() => void handleResetPassword()} type="button">
              {isSubmitting ? "Saving..." : "Reset Password"}
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        confirmLabel={isSubmitting ? "Deleting..." : "Delete User"}
        description={
          deleteTarget
            ? `Delete ${deleteTarget.label}. This removes the account and its related profile records.`
            : ""
        }
        isOpen={deleteTarget !== null}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDeleteUser()}
        title="Delete User"
      />
    </div>
  );
}
