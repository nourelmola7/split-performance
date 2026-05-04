"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";

import { Modal } from "@/components/admin/Modal";
import { SectionHeader } from "@/components/admin/SectionHeader";
import { SelectField } from "@/components/admin/SelectField";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { getPlayers } from "@/lib/admin/api";
import type { AdminPlayer } from "@/lib/admin/types";
import {
  assignPlan,
  createPlan,
  getPlans,
  type CreatePlanInput,
  type PlanRecord
} from "@/lib/plans/api";

type PlanBuilderProps = {
  ownerRole: "Admin" | "Coach";
};

type DraftExercise = {
  id: string;
  intensity: string;
  name: string;
  notes: string;
  reps: string;
  rest: string;
  sets: string;
  targetType: "REPS" | "TIME";
  time: string;
};

type DraftDay = {
  exercises: DraftExercise[];
  id: string;
};

type DraftWeek = {
  days: DraftDay[];
  id: string;
};

type DraftMonth = {
  id: string;
  weeks: DraftWeek[];
};

type PlanDraft = {
  isTemplate: boolean;
  months: DraftMonth[];
  name: string;
};

function createDraftId(prefix: string) {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }

  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function createDraftExercise(): DraftExercise {
  return {
    id: createDraftId("exercise"),
    intensity: "",
    name: "",
    notes: "",
    reps: "",
    rest: "",
    sets: "3",
    targetType: "REPS",
    time: ""
  };
}

function createDraftDay(): DraftDay {
  return {
    exercises: [createDraftExercise()],
    id: createDraftId("day")
  };
}

function createDraftWeek(): DraftWeek {
  return {
    days: [createDraftDay()],
    id: createDraftId("week")
  };
}

function createDraftMonth(): DraftMonth {
  return {
    id: createDraftId("month"),
    weeks: [createDraftWeek()]
  };
}

function createEmptyDraft(): PlanDraft {
  return {
    isTemplate: false,
    months: [createDraftMonth()],
    name: ""
  };
}

function getPlanDayCount(plan: PlanRecord) {
  return plan.months.reduce(
    (monthTotal, month) =>
      monthTotal +
      month.weeks.reduce((weekTotal, week) => weekTotal + week.days.length, 0),
    0
  );
}

function getPlanExerciseCount(plan: PlanRecord) {
  return plan.months.reduce(
    (monthTotal, month) =>
      monthTotal +
      month.weeks.reduce(
        (weekTotal, week) =>
          weekTotal +
          week.days.reduce(
            (dayTotal, day) => dayTotal + day.exercises.length,
            0
          ),
        0
      ),
    0
  );
}

function serializeDraft(draft: PlanDraft): CreatePlanInput {
  return {
    isTemplate: draft.isTemplate,
    months: draft.months.map((month, monthIndex) => ({
      order: monthIndex + 1,
      weeks: month.weeks.map((week, weekIndex) => ({
        order: weekIndex + 1,
        days: week.days.map((day, dayIndex) => ({
          order: dayIndex + 1,
          exercises: day.exercises
            .filter((exercise) => exercise.name.trim().length > 0)
            .map((exercise, exerciseIndex) => ({
              order: exerciseIndex + 1,
              name: exercise.name.trim(),
              sets: Math.max(Number.parseInt(exercise.sets, 10) || 1, 1),
              ...(exercise.targetType === "REPS"
                ? { reps: Math.max(Number.parseInt(exercise.reps, 10) || 1, 1) }
                : { time: exercise.time.trim() || "30 sec" }),
              intensity: exercise.intensity.trim() || undefined,
              notes: exercise.notes.trim() || undefined,
              rest: exercise.rest.trim() || undefined
            }))
        }))
      }))
    })),
    name: draft.name.trim()
  };
}

function flattenKnownPlayers(plans: PlanRecord[]) {
  const players = new Map<string, { id: string; label: string }>();

  for (const plan of plans) {
    for (const player of plan.assignedPlayers) {
      if (!players.has(player.id)) {
        players.set(player.id, {
          id: player.id,
          label: `${player.name} (@${player.username})`
        });
      }
    }
  }

  return Array.from(players.values());
}

export function PlanBuilder({ ownerRole }: PlanBuilderProps) {
  const [plans, setPlans] = useState<PlanRecord[]>([]);
  const [players, setPlayers] = useState<AdminPlayer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPlanId, setSelectedPlanId] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [draft, setDraft] = useState<PlanDraft>(createEmptyDraft);
  const [isSubmittingCreate, setIsSubmittingCreate] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [assignPlanId, setAssignPlanId] = useState<string | null>(null);
  const [selectedAssignPlayerId, setSelectedAssignPlayerId] = useState("");
  const [manualAssignPlayerId, setManualAssignPlayerId] = useState("");
  const [assignError, setAssignError] = useState<string | null>(null);
  const [isAssigning, setIsAssigning] = useState(false);

  const activePlan = useMemo(
    () => plans.find((plan) => plan.id === selectedPlanId) ?? plans[0] ?? null,
    [plans, selectedPlanId]
  );

  const knownPlayers = useMemo(() => flattenKnownPlayers(plans), [plans]);

  async function loadPlans() {
    setIsLoading(true);
    setError(null);

    try {
      const [nextPlans, nextPlayers] = await Promise.all([
        getPlans(),
        ownerRole === "Admin" ? getPlayers() : Promise.resolve([])
      ]);

      setPlans(nextPlans);
      setPlayers(nextPlayers);
      setSelectedPlanId((currentSelectedPlanId) => {
        if (currentSelectedPlanId && nextPlans.some((plan) => plan.id === currentSelectedPlanId)) {
          return currentSelectedPlanId;
        }

        return nextPlans[0]?.id ?? "";
      });
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load plans.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    let isMounted = true;

    async function hydratePlans() {
      try {
        const [nextPlans, nextPlayers] = await Promise.all([
          getPlans(),
          ownerRole === "Admin" ? getPlayers() : Promise.resolve([])
        ]);

        if (!isMounted) {
          return;
        }

        setPlans(nextPlans);
        setPlayers(nextPlayers);
        setSelectedPlanId((currentSelectedPlanId) => {
          if (
            currentSelectedPlanId &&
            nextPlans.some((plan) => plan.id === currentSelectedPlanId)
          ) {
            return currentSelectedPlanId;
          }

          return nextPlans[0]?.id ?? "";
        });
      } catch (loadError) {
        if (isMounted) {
          setError(loadError instanceof Error ? loadError.message : "Unable to load plans.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void hydratePlans();

    return () => {
      isMounted = false;
    };
  }, [ownerRole]);

  function openCreateModal() {
    setDraft(createEmptyDraft());
    setCreateError(null);
    setIsCreateOpen(true);
  }

  function closeCreateModal() {
    setIsCreateOpen(false);
    setCreateError(null);
  }

  function addMonth() {
    setDraft((currentDraft) => ({
      ...currentDraft,
      months: [...currentDraft.months, createDraftMonth()]
    }));
  }

  function removeMonth(monthId: string) {
    setDraft((currentDraft) => ({
      ...currentDraft,
      months:
        currentDraft.months.filter((month) => month.id !== monthId).length > 0
          ? currentDraft.months.filter((month) => month.id !== monthId)
          : [createDraftMonth()]
    }));
  }

  function addWeek(monthId: string) {
    setDraft((currentDraft) => ({
      ...currentDraft,
      months: currentDraft.months.map((month) =>
        month.id === monthId
          ? {
              ...month,
              weeks: [...month.weeks, createDraftWeek()]
            }
          : month
      )
    }));
  }

  function removeWeek(monthId: string, weekId: string) {
    setDraft((currentDraft) => ({
      ...currentDraft,
      months: currentDraft.months.map((month) =>
        month.id === monthId
          ? {
              ...month,
              weeks:
                month.weeks.filter((week) => week.id !== weekId).length > 0
                  ? month.weeks.filter((week) => week.id !== weekId)
                  : [createDraftWeek()]
            }
          : month
      )
    }));
  }

  function addDay(monthId: string, weekId: string) {
    setDraft((currentDraft) => ({
      ...currentDraft,
      months: currentDraft.months.map((month) =>
        month.id === monthId
          ? {
              ...month,
              weeks: month.weeks.map((week) =>
                week.id === weekId
                  ? {
                      ...week,
                      days: [...week.days, createDraftDay()]
                    }
                  : week
              )
            }
          : month
      )
    }));
  }

  function removeDay(monthId: string, weekId: string, dayId: string) {
    setDraft((currentDraft) => ({
      ...currentDraft,
      months: currentDraft.months.map((month) =>
        month.id === monthId
          ? {
              ...month,
              weeks: month.weeks.map((week) =>
                week.id === weekId
                  ? {
                      ...week,
                      days:
                        week.days.filter((day) => day.id !== dayId).length > 0
                          ? week.days.filter((day) => day.id !== dayId)
                          : [createDraftDay()]
                    }
                  : week
              )
            }
          : month
      )
    }));
  }

  function addExercise(monthId: string, weekId: string, dayId: string) {
    setDraft((currentDraft) => ({
      ...currentDraft,
      months: currentDraft.months.map((month) =>
        month.id === monthId
          ? {
              ...month,
              weeks: month.weeks.map((week) =>
                week.id === weekId
                  ? {
                      ...week,
                      days: week.days.map((day) =>
                        day.id === dayId
                          ? {
                              ...day,
                              exercises: [...day.exercises, createDraftExercise()]
                            }
                          : day
                      )
                    }
                  : week
              )
            }
          : month
      )
    }));
  }

  function removeExercise(
    monthId: string,
    weekId: string,
    dayId: string,
    exerciseId: string
  ) {
    setDraft((currentDraft) => ({
      ...currentDraft,
      months: currentDraft.months.map((month) =>
        month.id === monthId
          ? {
              ...month,
              weeks: month.weeks.map((week) =>
                week.id === weekId
                  ? {
                      ...week,
                      days: week.days.map((day) =>
                        day.id === dayId
                          ? {
                              ...day,
                              exercises:
                                day.exercises.filter((exercise) => exercise.id !== exerciseId)
                                  .length > 0
                                  ? day.exercises.filter(
                                      (exercise) => exercise.id !== exerciseId
                                    )
                                  : [createDraftExercise()]
                            }
                          : day
                      )
                    }
                  : week
              )
            }
          : month
      )
    }));
  }

  function updateExerciseField(
    monthId: string,
    weekId: string,
    dayId: string,
    exerciseId: string,
    field: keyof DraftExercise,
    value: string
  ) {
    setDraft((currentDraft) => ({
      ...currentDraft,
      months: currentDraft.months.map((month) =>
        month.id === monthId
          ? {
              ...month,
              weeks: month.weeks.map((week) =>
                week.id === weekId
                  ? {
                      ...week,
                      days: week.days.map((day) =>
                        day.id === dayId
                          ? {
                              ...day,
                              exercises: day.exercises.map((exercise) =>
                                exercise.id === exerciseId
                                  ? {
                                      ...exercise,
                                      [field]: value
                                    }
                                  : exercise
                              )
                            }
                          : day
                      )
                    }
                  : week
              )
            }
          : month
      )
    }));
  }

  async function handleCreatePlan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = draft.name.trim();

    if (!trimmedName) {
      setCreateError("Plan name is required.");
      return;
    }

    setIsSubmittingCreate(true);
    setCreateError(null);

    try {
      const createdPlan = await createPlan(serializeDraft(draft));
      setPlans((currentPlans) => [createdPlan, ...currentPlans]);
      setSelectedPlanId(createdPlan.id);
      closeCreateModal();
    } catch (submissionError) {
      setCreateError(
        submissionError instanceof Error ? submissionError.message : "Unable to create plan."
      );
    } finally {
      setIsSubmittingCreate(false);
    }
  }

  function openAssignModal(planId: string) {
    setAssignPlanId(planId);
    setSelectedAssignPlayerId("");
    setManualAssignPlayerId("");
    setAssignError(null);
  }

  function closeAssignModal() {
    setAssignPlanId(null);
    setSelectedAssignPlayerId("");
    setManualAssignPlayerId("");
    setAssignError(null);
  }

  async function handleAssignPlan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const playerId = (selectedAssignPlayerId || manualAssignPlayerId).trim();

    if (!assignPlanId || !playerId) {
      setAssignError("Player selection is required.");
      return;
    }

    setIsAssigning(true);
    setAssignError(null);

    try {
      const updatedPlan = await assignPlan(assignPlanId, playerId);
      setPlans((currentPlans) =>
        currentPlans.map((plan) => (plan.id === updatedPlan.id ? updatedPlan : plan))
      );
      closeAssignModal();
    } catch (assignmentError) {
      setAssignError(
        assignmentError instanceof Error ? assignmentError.message : "Unable to assign plan."
      );
    } finally {
      setIsAssigning(false);
    }
  }

  const assignOptions =
    ownerRole === "Admin"
      ? players.map((player) => ({
          label: `${player.name} (@${player.username})`,
          value: player.id
        }))
      : knownPlayers.map((player) => ({
          label: player.label,
          value: player.id
        }));

  return (
    <div className="space-y-8">
      <SectionHeader
        actions={<Button onClick={openCreateModal}>Create Plan</Button>}
        description="Plans now load from the backend, creation persists through the API, and assignment uses the real player-plan relationship."
        eyebrow={`${ownerRole} Plan Builder`}
        title="Workout Plans"
      />

      {isLoading ? (
        <Card className="p-8 text-center">Loading plans...</Card>
      ) : error ? (
        <Card className="space-y-4 p-8 text-center">
          <div className="text-lg font-bold text-brand-orange">{error}</div>
          <Button onClick={() => void loadPlans()} variant="secondary">
            Retry
          </Button>
        </Card>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[1fr_24rem]">
          <section className="space-y-5">
            {activePlan ? (
              <>
                <Card className="p-5">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <div className="text-sm font-black uppercase text-brand-orange">
                        Active Plan
                      </div>
                      <h2 className="mt-2 text-3xl">{activePlan.name}</h2>
                      <p className="mt-2 text-sm text-white/60">
                        Created by {activePlan.createdBy.name}. {getPlanDayCount(activePlan)} total
                        days and {getPlanExerciseCount(activePlan)} exercises.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {activePlan.isTemplate ? (
                        <span className="rounded-md border border-brand-orange/30 bg-brand-orange/10 px-3 py-2 text-xs font-black uppercase tracking-[0.16em] text-brand-orange">
                          Template
                        </span>
                      ) : null}
                      <Button onClick={() => openAssignModal(activePlan.id)} variant="secondary">
                        Assign Plan
                      </Button>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {activePlan.assignedPlayers.length > 0 ? (
                      activePlan.assignedPlayers.map((player) => (
                        <span
                          className="rounded-md border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-white/70"
                          key={player.id}
                        >
                          {player.name}
                        </span>
                      ))
                    ) : (
                      <span className="rounded-md border border-dashed border-white/10 px-3 py-2 text-xs text-white/45">
                        No player assigned
                      </span>
                    )}
                  </div>
                </Card>

                {activePlan.months.length > 0 ? (
                  <div className="space-y-5">
                    {activePlan.months.map((month) => (
                      <Card className="p-5" key={month.id}>
                        <div className="flex items-center justify-between gap-3">
                          <h3 className="text-2xl">Month {month.order}</h3>
                          <div className="text-xs font-bold uppercase tracking-[0.18em] text-white/45">
                            {month.weeks.length} weeks
                          </div>
                        </div>
                        <div className="mt-4 space-y-4">
                          {month.weeks.map((week) => (
                            <div
                              className="rounded-md border border-white/10 bg-white/[0.03] p-4"
                              key={week.id}
                            >
                              <div className="flex items-center justify-between gap-3">
                                <h4 className="text-xl">Week {week.order}</h4>
                                <div className="text-xs font-bold uppercase tracking-[0.18em] text-white/45">
                                  {week.days.length} days
                                </div>
                              </div>
                              <div className="mt-4 grid gap-4 lg:grid-cols-2">
                                {week.days.map((day) => (
                                  <div
                                    className="rounded-md border border-white/10 bg-surface-ink/60 p-4"
                                    key={day.id}
                                  >
                                    <div className="text-sm font-black uppercase tracking-[0.18em] text-brand-orange">
                                      Day {day.order}
                                    </div>
                                    <div className="mt-3 space-y-3">
                                      {day.exercises.length > 0 ? (
                                        day.exercises.map((exercise) => (
                                          <div
                                            className="rounded-md border border-white/10 bg-white/[0.03] p-3"
                                            key={exercise.id}
                                          >
                                            <div className="font-bold text-white">{exercise.name}</div>
                                            <div className="mt-2 text-xs text-white/60">
                                              {exercise.sets} sets
                                              {exercise.reps ? ` x ${exercise.reps} reps` : ""}
                                              {exercise.time ? ` x ${exercise.time}` : ""}
                                              {exercise.rest ? ` | Rest ${exercise.rest}` : ""}
                                              {exercise.intensity
                                                ? ` | ${exercise.intensity}`
                                                : ""}
                                            </div>
                                            {exercise.notes ? (
                                              <p className="mt-2 text-sm text-white/58">
                                                {exercise.notes}
                                              </p>
                                            ) : null}
                                          </div>
                                        ))
                                      ) : (
                                        <div className="rounded-md border border-dashed border-white/10 p-3 text-sm text-white/45">
                                          No exercises configured for this day.
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <Card className="p-8 text-center">
                    This plan has no training structure yet.
                  </Card>
                )}
              </>
            ) : (
              <Card className="p-8 text-center">
                No plans found yet. Create the first plan to start using the API-backed builder.
              </Card>
            )}
          </section>

          <aside className="space-y-5">
            <Card className="p-4">
              <div className="mb-4">
                <h2 className="text-2xl">Plans</h2>
                <p className="mt-1 text-sm text-white/60">
                  Backend-backed plans available to this {ownerRole.toLowerCase()} account.
                </p>
              </div>
              <div className="space-y-3">
                {plans.length > 0 ? (
                  plans.map((plan) => (
                    <button
                      className={`block w-full rounded-md border p-4 text-left transition ${
                        activePlan?.id === plan.id
                          ? "border-brand-orange/40 bg-brand-orange/10"
                          : "border-white/10 bg-white/[0.03] hover:border-brand-orange/30"
                      }`}
                      key={plan.id}
                      onClick={() => setSelectedPlanId(plan.id)}
                      type="button"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="font-bold text-white">{plan.name}</div>
                          <div className="mt-1 text-xs text-white/55">
                            {plan.months.length} months | {getPlanDayCount(plan)} days
                          </div>
                        </div>
                        {plan.isTemplate ? (
                          <span className="rounded-md border border-brand-orange/30 bg-brand-orange/10 px-2 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-brand-orange">
                            Template
                          </span>
                        ) : null}
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="rounded-md border border-dashed border-white/10 p-4 text-sm text-white/45">
                    No plans returned by the API.
                  </div>
                )}
              </div>
            </Card>

            <Card className="p-4">
              <div className="mb-4">
                <h2 className="text-2xl">Assignment Notes</h2>
                <p className="mt-1 text-sm text-white/60">
                  Admins get a real player dropdown. Coaches can assign to known players or paste a
                  player UUID until the backend exposes a coach player directory.
                </p>
              </div>
              <div className="space-y-3 text-sm text-white/62">
                <div className="rounded-md border border-white/10 bg-white/[0.03] p-4">
                  GET <span className="font-bold text-white">/plans</span>
                </div>
                <div className="rounded-md border border-white/10 bg-white/[0.03] p-4">
                  POST <span className="font-bold text-white">/plans</span>
                </div>
                <div className="rounded-md border border-white/10 bg-white/[0.03] p-4">
                  POST <span className="font-bold text-white">/plans/:id/assign</span>
                </div>
              </div>
            </Card>
          </aside>
        </div>
      )}

      <Modal
        description="Build the exact structure that will be persisted to the backend. This version reflects the real API shape: months, weeks, days, and exercises."
        isOpen={isCreateOpen}
        onClose={closeCreateModal}
        title="Create Plan"
      >
        <form className="space-y-5" onSubmit={handleCreatePlan}>
          <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-end">
            <Input
              id="create-plan-name"
              label="Plan Name"
              onChange={(event) =>
                setDraft((currentDraft) => ({
                  ...currentDraft,
                  name: event.target.value
                }))
              }
              placeholder="Off-season power block"
              required
              value={draft.name}
            />
            <label className="flex min-h-12 items-center gap-3 rounded-md border border-white/10 bg-white/[0.03] px-4 py-3 text-sm font-semibold text-white">
              <input
                checked={draft.isTemplate}
                className="h-4 w-4 accent-brand-orange"
                onChange={(event) =>
                  setDraft((currentDraft) => ({
                    ...currentDraft,
                    isTemplate: event.target.checked
                  }))
                }
                type="checkbox"
              />
              Save as template
            </label>
          </div>

          <div className="flex justify-end">
            <Button onClick={addMonth} type="button" variant="secondary">
              Add Month
            </Button>
          </div>

          <div className="max-h-[34rem] space-y-4 overflow-y-auto pr-1">
            {draft.months.map((month, monthIndex) => (
              <Card className="p-4" key={month.id}>
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-xl">Month {monthIndex + 1}</h3>
                  <Button onClick={() => removeMonth(month.id)} type="button" variant="secondary">
                    Remove
                  </Button>
                </div>

                <div className="mt-4 space-y-4">
                  {month.weeks.map((week, weekIndex) => (
                    <div className="rounded-md border border-white/10 bg-white/[0.03] p-4" key={week.id}>
                      <div className="flex items-center justify-between gap-3">
                        <h4 className="text-lg">Week {weekIndex + 1}</h4>
                        <div className="flex gap-2">
                          <Button
                            onClick={() => addDay(month.id, week.id)}
                            type="button"
                            variant="secondary"
                          >
                            Add Day
                          </Button>
                          <Button
                            onClick={() => removeWeek(month.id, week.id)}
                            type="button"
                            variant="secondary"
                          >
                            Remove
                          </Button>
                        </div>
                      </div>

                      <div className="mt-4 space-y-4">
                        {week.days.map((day, dayIndex) => (
                          <div
                            className="rounded-md border border-white/10 bg-surface-ink/60 p-4"
                            key={day.id}
                          >
                            <div className="flex items-center justify-between gap-3">
                              <div className="text-sm font-black uppercase tracking-[0.18em] text-brand-orange">
                                Day {dayIndex + 1}
                              </div>
                              <div className="flex gap-2">
                                <Button
                                  onClick={() => addExercise(month.id, week.id, day.id)}
                                  type="button"
                                  variant="secondary"
                                >
                                  Add Exercise
                                </Button>
                                <Button
                                  onClick={() => removeDay(month.id, week.id, day.id)}
                                  type="button"
                                  variant="secondary"
                                >
                                  Remove
                                </Button>
                              </div>
                            </div>

                            <div className="mt-4 space-y-4">
                              {day.exercises.map((exercise) => (
                                <div
                                  className="rounded-md border border-white/10 bg-white/[0.03] p-4"
                                  key={exercise.id}
                                >
                                  <div className="grid gap-4 md:grid-cols-2">
                                    <Input
                                      id={`exercise-name-${exercise.id}`}
                                      label="Exercise Name"
                                      onChange={(event) =>
                                        updateExerciseField(
                                          month.id,
                                          week.id,
                                          day.id,
                                          exercise.id,
                                          "name",
                                          event.target.value
                                        )
                                      }
                                      placeholder="Trap bar deadlift"
                                      value={exercise.name}
                                    />
                                    <Input
                                      id={`exercise-sets-${exercise.id}`}
                                      label="Sets"
                                      min="1"
                                      onChange={(event) =>
                                        updateExerciseField(
                                          month.id,
                                          week.id,
                                          day.id,
                                          exercise.id,
                                          "sets",
                                          event.target.value
                                        )
                                      }
                                      type="number"
                                      value={exercise.sets}
                                    />
                                  </div>

                                  <div className="mt-4 grid gap-4 md:grid-cols-4">
                                    <SelectField
                                      id={`exercise-target-${exercise.id}`}
                                      label="Target"
                                      onChange={(event) =>
                                        updateExerciseField(
                                          month.id,
                                          week.id,
                                          day.id,
                                          exercise.id,
                                          "targetType",
                                          event.target.value
                                        )
                                      }
                                      options={[
                                        { label: "Reps", value: "REPS" },
                                        { label: "Time", value: "TIME" }
                                      ]}
                                      value={exercise.targetType}
                                    />
                                    {exercise.targetType === "REPS" ? (
                                      <Input
                                        id={`exercise-reps-${exercise.id}`}
                                        label="Reps"
                                        min="1"
                                        onChange={(event) =>
                                          updateExerciseField(
                                            month.id,
                                            week.id,
                                            day.id,
                                            exercise.id,
                                            "reps",
                                            event.target.value
                                          )
                                        }
                                        type="number"
                                        value={exercise.reps}
                                      />
                                    ) : (
                                      <Input
                                        id={`exercise-time-${exercise.id}`}
                                        label="Time"
                                        onChange={(event) =>
                                          updateExerciseField(
                                            month.id,
                                            week.id,
                                            day.id,
                                            exercise.id,
                                            "time",
                                            event.target.value
                                          )
                                        }
                                        placeholder="45 sec"
                                        value={exercise.time}
                                      />
                                    )}
                                    <Input
                                      id={`exercise-rest-${exercise.id}`}
                                      label="Rest"
                                      onChange={(event) =>
                                        updateExerciseField(
                                          month.id,
                                          week.id,
                                          day.id,
                                          exercise.id,
                                          "rest",
                                          event.target.value
                                        )
                                      }
                                      placeholder="90 sec"
                                      value={exercise.rest}
                                    />
                                    <Input
                                      id={`exercise-intensity-${exercise.id}`}
                                      label="Intensity"
                                      onChange={(event) =>
                                        updateExerciseField(
                                          month.id,
                                          week.id,
                                          day.id,
                                          exercise.id,
                                          "intensity",
                                          event.target.value
                                        )
                                      }
                                      placeholder="RPE 8"
                                      value={exercise.intensity}
                                    />
                                  </div>

                                  <label className="mt-4 block">
                                    <span className="mb-2 block text-sm font-semibold text-white">
                                      Notes
                                    </span>
                                    <textarea
                                      className="input min-h-24 resize-y"
                                      onChange={(event) =>
                                        updateExerciseField(
                                          month.id,
                                          week.id,
                                          day.id,
                                          exercise.id,
                                          "notes",
                                          event.target.value
                                        )
                                      }
                                      placeholder="Execution cues or coaching notes"
                                      value={exercise.notes}
                                    />
                                  </label>

                                  <div className="mt-4 flex justify-end">
                                    <Button
                                      onClick={() =>
                                        removeExercise(
                                          month.id,
                                          week.id,
                                          day.id,
                                          exercise.id
                                        )
                                      }
                                      type="button"
                                      variant="secondary"
                                    >
                                      Remove Exercise
                                    </Button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex justify-end">
                  <Button onClick={() => addWeek(month.id)} type="button" variant="secondary">
                    Add Week
                  </Button>
                </div>
              </Card>
            ))}
          </div>

          {createError ? (
            <div className="rounded-md border border-brand-orange/40 bg-brand-orange/10 px-4 py-3 text-sm font-semibold text-brand-orange">
              {createError}
            </div>
          ) : null}

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button onClick={closeCreateModal} type="button" variant="secondary">
              Cancel
            </Button>
            <Button disabled={isSubmittingCreate} type="submit">
              {isSubmittingCreate ? "Creating..." : "Create Plan"}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        description="Assign the selected plan to a real player record through the backend."
        isOpen={Boolean(assignPlanId)}
        onClose={closeAssignModal}
        title="Assign Plan"
      >
        <form className="space-y-4" onSubmit={handleAssignPlan}>
          {assignOptions.length > 0 ? (
            <SelectField
              id="assign-player-select"
              label="Player"
              onChange={(event) => setSelectedAssignPlayerId(event.target.value)}
              options={[
                { label: "Select a player", value: "" },
                ...assignOptions
              ]}
              value={selectedAssignPlayerId}
            />
          ) : null}

          {ownerRole === "Coach" || assignOptions.length === 0 ? (
            <Input
              id="assign-player-id"
              label={assignOptions.length > 0 ? "Or Player ID" : "Player ID"}
              onChange={(event) => setManualAssignPlayerId(event.target.value)}
              placeholder="Paste player UUID"
              value={manualAssignPlayerId}
            />
          ) : null}

          {assignError ? (
            <div className="rounded-md border border-brand-orange/40 bg-brand-orange/10 px-4 py-3 text-sm font-semibold text-brand-orange">
              {assignError}
            </div>
          ) : null}

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button onClick={closeAssignModal} type="button" variant="secondary">
              Cancel
            </Button>
            <Button disabled={isAssigning} type="submit">
              {isAssigning ? "Assigning..." : "Assign Plan"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
