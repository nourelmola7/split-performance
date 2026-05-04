"use client";

import { useEffect, useMemo, useState } from "react";

import { SearchInput } from "@/components/admin/SearchInput";
import { SectionHeader } from "@/components/admin/SectionHeader";
import { SelectField } from "@/components/admin/SelectField";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  getPlayerAnalytics,
  getPlayerNutrition,
  getPlayerWorkoutHistory,
  type ExerciseProgressRecord
} from "@/lib/player/api";
import { getPlans, type PlanRecord } from "@/lib/plans/api";

type CoachPlayerRecord = {
  averageReadinessScore: number;
  currentPlan: string;
  id: string;
  lastActivity: string | null;
  name: string;
  nutritionPlan: string | null;
  progress: ExerciseProgressRecord[];
  totalPlanDays: number;
  username: string;
  workoutCompletionPercentage: number;
};

function buildProgressPath(
  points: Array<{ reps: number | null; weight: number | null }>,
  key: "reps" | "weight"
) {
  const values = points
    .map((point) => point[key])
    .filter((value): value is number => typeof value === "number");

  if (values.length === 0) {
    return "";
  }

  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = Math.max(max - min, 1);

  return points
    .map((point, index) => {
      const numericValue = typeof point[key] === "number" ? point[key] : min;
      const x = points.length === 1 ? 50 : (index / (points.length - 1)) * 100;
      const y = 90 - ((numericValue - min) / range) * 70;

      return `${index === 0 ? "M" : "L"} ${x} ${y}`;
    })
    .join(" ");
}

function getPlanDayCount(plan: PlanRecord) {
  return plan.months.reduce(
    (monthTotal, month) =>
      monthTotal +
      month.weeks.reduce((weekTotal, week) => weekTotal + week.days.length, 0),
    0
  );
}

function formatShortDate(value: string | null) {
  if (!value) {
    return "No recent activity";
  }

  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short"
  }).format(new Date(value));
}

export function CoachDashboard() {
  const [plans, setPlans] = useState<PlanRecord[]>([]);
  const [players, setPlayers] = useState<CoachPlayerRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [selectedPlayerId, setSelectedPlayerId] = useState("");
  const [selectedExerciseId, setSelectedExerciseId] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadCoachDashboard() {
      try {
        const nextPlans = await getPlans();

        const playerPlanPairs = nextPlans.flatMap((plan) =>
          plan.assignedPlayers.map((player) => ({
            plan,
            player
          }))
        );

        const uniquePlayers = new Map<
          string,
          {
            name: string;
            plan: PlanRecord;
            username: string;
          }
        >();

        for (const pair of playerPlanPairs) {
          if (!uniquePlayers.has(pair.player.id)) {
            uniquePlayers.set(pair.player.id, {
              name: pair.player.name,
              plan: pair.plan,
              username: pair.player.username
            });
          }
        }

        const nextPlayers = await Promise.all(
          Array.from(uniquePlayers.entries()).map(async ([playerId, record]) => {
            const [analytics, nutrition, workoutHistory] = await Promise.all([
              getPlayerAnalytics(playerId),
              getPlayerNutrition(playerId),
              getPlayerWorkoutHistory(playerId)
            ]);

            return {
              averageReadinessScore: analytics.averageReadinessScore,
              currentPlan: record.plan.name,
              id: playerId,
              lastActivity: workoutHistory[0]?.date ?? null,
              name: record.name,
              nutritionPlan: nutrition?.name ?? null,
              progress: analytics.progress,
              totalPlanDays: getPlanDayCount(record.plan),
              username: record.username,
              workoutCompletionPercentage:
                analytics.workoutCompletion.workoutCompletionPercentage
            };
          })
        );

        if (!isMounted) {
          return;
        }

        setPlans(nextPlans);
        setPlayers(nextPlayers);
        setSelectedPlayerId((currentSelectedPlayerId) => {
          if (
            currentSelectedPlayerId &&
            nextPlayers.some((player) => player.id === currentSelectedPlayerId)
          ) {
            return currentSelectedPlayerId;
          }

          return nextPlayers[0]?.id ?? "";
        });
      } catch (loadError) {
        if (isMounted) {
          setError(
            loadError instanceof Error ? loadError.message : "Unable to load coach dashboard."
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void loadCoachDashboard();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredPlayers = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return players.filter((player) => {
      if (!normalizedQuery) {
        return true;
      }

      return (
        player.name.toLowerCase().includes(normalizedQuery) ||
        player.username.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [players, query]);

  const selectedPlayer =
    filteredPlayers.find((player) => player.id === selectedPlayerId) ??
    players.find((player) => player.id === selectedPlayerId) ??
    filteredPlayers[0] ??
    players[0] ??
    null;

  const selectedProgress =
    selectedPlayer?.progress.find((record) => record.exerciseId === selectedExerciseId) ??
    selectedPlayer?.progress[0] ??
    null;

  const recentSessions = players.filter((player) => player.lastActivity).length;
  const attentionPlayers = players.filter((player) => player.averageReadinessScore < 3);
  const activePlans = plans.filter((plan) => plan.assignedPlayers.length > 0).length;
  const weightPath = buildProgressPath(selectedProgress?.history ?? [], "weight");
  const repsPath = buildProgressPath(selectedProgress?.history ?? [], "reps");

  if (isLoading) {
    return <Card className="p-8 text-center">Loading coach dashboard...</Card>;
  }

  if (error) {
    return (
      <Card className="p-8 text-center">
        <div className="text-lg font-bold text-brand-orange">{error}</div>
      </Card>
    );
  }

  return (
    <div className="space-y-8">
      <SectionHeader
        actions={
          <ButtonLink href="/dashboard/coach/plans" variant="secondary">
            Open Plan Builder
          </ButtonLink>
        }
        description="This dashboard now reads live plan assignments, player analytics, workout history, and nutrition plans from the backend."
        eyebrow="Coach Dashboard"
        title="Coach Control Room"
      />

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          {
            detail: "Players currently attached to accessible plans",
            label: "Assigned Players",
            value: String(players.length)
          },
          {
            detail: "Players with low average readiness",
            label: "Needs Attention",
            value: String(attentionPlayers.length)
          },
          {
            detail: "Plans with one or more assigned players",
            label: "Active Plans",
            value: String(activePlans)
          },
          {
            detail: "Players with logged workout history",
            label: "Active Athletes",
            value: String(recentSessions)
          }
        ].map((card) => (
          <Card className="p-5" key={card.label}>
            <div className="text-sm font-semibold text-white/55">{card.label}</div>
            <div className="mt-3 text-3xl font-black text-white">{card.value}</div>
            <p className="mt-3 text-sm text-white/58">{card.detail}</p>
          </Card>
        ))}
      </section>

      <section className="space-y-5" id="players">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="text-sm font-black uppercase tracking-[0.18em] text-brand-orange">
              Players
            </div>
            <h2 className="mt-2 text-3xl">Assigned Athletes</h2>
            <p className="mt-2 text-sm text-white/58">
              Search the players connected to plans you can manage.
            </p>
          </div>
          <div className="w-full max-w-md">
            <SearchInput
              label="Search Players"
              onChange={setQuery}
              placeholder="Search by player name or username"
              value={query}
            />
          </div>
        </div>

        <div className="grid gap-4">
          {filteredPlayers.length > 0 ? (
            filteredPlayers.map((player) => (
              <button
                className={`rounded-md border p-4 text-left transition ${
                  selectedPlayer?.id === player.id
                    ? "border-brand-orange/40 bg-brand-orange/10"
                    : "border-white/10 bg-white/[0.03] hover:border-brand-orange/30"
                }`}
                key={player.id}
                onClick={() => setSelectedPlayerId(player.id)}
                type="button"
              >
                <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                  <div>
                    <div className="text-xl font-bold text-white">{player.name}</div>
                    <div className="mt-1 text-sm text-white/58">@{player.username}</div>
                    <div className="mt-2 text-sm text-white/62">{player.currentPlan}</div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3 xl:w-[26rem]">
                    <div className="rounded-md border border-white/10 bg-surface-ink/60 p-3">
                      <div className="text-xs font-black uppercase tracking-[0.16em] text-white/45">
                        Completion
                      </div>
                      <div className="mt-2 text-xl font-black text-white">
                        {player.workoutCompletionPercentage.toFixed(0)}%
                      </div>
                    </div>
                    <div className="rounded-md border border-white/10 bg-surface-ink/60 p-3">
                      <div className="text-xs font-black uppercase tracking-[0.16em] text-white/45">
                        Readiness
                      </div>
                      <div className="mt-2 text-xl font-black text-white">
                        {player.averageReadinessScore.toFixed(1)}/5
                      </div>
                    </div>
                    <div className="rounded-md border border-white/10 bg-surface-ink/60 p-3">
                      <div className="text-xs font-black uppercase tracking-[0.16em] text-white/45">
                        Last Activity
                      </div>
                      <div className="mt-2 text-sm font-semibold text-white">
                        {formatShortDate(player.lastActivity)}
                      </div>
                    </div>
                  </div>
                </div>
              </button>
            ))
          ) : (
            <Card className="p-8 text-center">
              No assigned players are available for this coach view yet.
            </Card>
          )}
        </div>
      </section>

      {selectedPlayer ? (
        <>
          <section className="grid gap-6 xl:grid-cols-[1fr_22rem]">
            <Card className="p-5">
              <div className="text-sm font-black uppercase tracking-[0.18em] text-brand-orange">
                Player Profile
              </div>
              <h2 className="mt-2 text-3xl">{selectedPlayer.name}</h2>
              <p className="mt-2 text-sm text-white/58">
                Current plan, nutrition assignment, and live completion metrics.
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  ["Current Plan", selectedPlayer.currentPlan],
                  ["Plan Days", String(selectedPlayer.totalPlanDays)],
                  ["Nutrition Plan", selectedPlayer.nutritionPlan ?? "Not assigned"],
                  ["Last Activity", formatShortDate(selectedPlayer.lastActivity)]
                ].map(([label, value]) => (
                  <div className="rounded-md border border-white/10 bg-white/[0.03] p-4" key={label}>
                    <div className="text-xs font-black uppercase tracking-[0.16em] text-white/45">
                      {label}
                    </div>
                    <div className="mt-2 font-bold text-white">{value}</div>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-5">
              <h2 className="text-2xl">Attention</h2>
              <div className="mt-5 space-y-4">
                <div className="rounded-md border border-white/10 bg-white/[0.03] p-4">
                  <div className="text-sm font-semibold text-white/55">Average Readiness</div>
                  <div className="mt-3 text-3xl font-black text-white">
                    {selectedPlayer.averageReadinessScore.toFixed(1)}/5
                  </div>
                </div>
                <div className="rounded-md border border-white/10 bg-white/[0.03] p-4">
                  <div className="text-sm font-semibold text-white/55">Workout Completion</div>
                  <div className="mt-3 text-3xl font-black text-white">
                    {selectedPlayer.workoutCompletionPercentage.toFixed(0)}%
                  </div>
                </div>
                <div className="rounded-md border border-white/10 bg-white/[0.03] p-4 text-sm text-white/62">
                  {selectedPlayer.averageReadinessScore < 3
                    ? "Readiness is trending low. Check current workload and recovery."
                    : "Readiness is holding in a stable range."}
                </div>
              </div>
            </Card>
          </section>

          <section className="grid gap-6 xl:grid-cols-[1fr_22rem]" id="messages">
            <Card className="p-5">
              <div className="grid gap-4 lg:grid-cols-[1fr_16rem] lg:items-start">
                <div>
                  <div className="text-sm font-black uppercase tracking-[0.18em] text-brand-orange">
                    Progress
                  </div>
                  <h2 className="mt-2 text-3xl">
                    {selectedProgress?.exerciseName ?? "No progress data"}
                  </h2>
                  <p className="mt-2 text-sm text-white/58">
                    This chart reflects the real workout history submitted by the player.
                  </p>
                </div>
                <SelectField
                  id="coach-progress-exercise"
                  label="Exercise"
                  onChange={(event) => setSelectedExerciseId(event.target.value)}
                  options={
                    selectedPlayer.progress.length > 0
                      ? selectedPlayer.progress.map((record) => ({
                          label: record.exerciseName,
                          value: record.exerciseId
                        }))
                      : [{ label: "No progress logged", value: "" }]
                  }
                  value={selectedProgress?.exerciseId ?? ""}
                />
              </div>

              <div className="mt-6 rounded-md border border-white/10 bg-surface-ink/60 p-4">
                {selectedProgress && selectedProgress.history.length > 0 ? (
                  <>
                    <svg className="h-64 w-full" role="img" viewBox="0 0 100 100">
                      <title>Player progress</title>
                      <line
                        stroke="rgba(255,255,255,0.12)"
                        strokeWidth="0.5"
                        x1="0"
                        x2="100"
                        y1="90"
                        y2="90"
                      />
                      <line
                        stroke="rgba(255,255,255,0.12)"
                        strokeWidth="0.5"
                        x1="0"
                        x2="0"
                        y1="10"
                        y2="90"
                      />
                      {weightPath ? (
                        <path
                          d={weightPath}
                          fill="none"
                          stroke="#ff6b00"
                          strokeLinecap="round"
                          strokeWidth="2.4"
                        />
                      ) : null}
                      {repsPath ? (
                        <path
                          d={repsPath}
                          fill="none"
                          stroke="#f5f5f5"
                          strokeDasharray="4 4"
                          strokeLinecap="round"
                          strokeWidth="1.8"
                        />
                      ) : null}
                    </svg>
                    <div className="mt-3 flex flex-wrap gap-4 text-xs font-bold text-white/55">
                      <span className="text-brand-orange">Weight progression</span>
                      <span className="text-white">Reps progression</span>
                    </div>
                  </>
                ) : (
                  <div className="flex h-64 items-center justify-center text-sm text-white/45">
                    No submitted exercise data yet.
                  </div>
                )}
              </div>
            </Card>

            <Card className="p-5">
              <h2 className="text-2xl">Accessible Plans</h2>
              <div className="mt-5 space-y-3">
                {plans.slice(0, 5).map((plan) => (
                  <div className="rounded-md border border-white/10 bg-white/[0.03] p-4" key={plan.id}>
                    <div className="font-bold text-white">{plan.name}</div>
                    <div className="mt-1 text-sm text-white/58">
                      {plan.assignedPlayers.length} assigned players
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </section>
        </>
      ) : null}
    </div>
  );
}
