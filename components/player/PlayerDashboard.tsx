"use client";

import { useEffect, useMemo, useState } from "react";

import { SectionHeader } from "@/components/admin/SectionHeader";
import { SelectField } from "@/components/admin/SelectField";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import {
  getCurrentUser,
  getNutritionAdherence,
  getPlayerNutrition,
  getPlayerPlan,
  getPlayerProgress,
  getPlayerWorkoutHistory,
  submitWorkout,
  trackNutrition,
  type ExerciseProgressRecord,
  type NutritionAdherence,
  type NutritionPlan,
  type PlayerPlan,
  type PlayerPlanDay,
  type WorkoutHistoryGroup
} from "@/lib/player/api";

type WorkoutDraftMap = Record<
  string,
  Record<
    string,
    {
      notes: string;
      reps: string;
      weight: string;
    }
  >
>;

function formatShortDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short"
  }).format(new Date(value));
}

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

function getDayLabel(day: PlayerPlanDay) {
  return `M${day.monthOrder} / W${day.weekOrder} / D${day.order}`;
}

function getCompletedDayIds(history: WorkoutHistoryGroup[]) {
  return new Set(
    history.flatMap((group) => group.sessions.map((session) => session.dayId))
  );
}

export function PlayerDashboard() {
  const [playerName, setPlayerName] = useState("");
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [plan, setPlan] = useState<PlayerPlan | null>(null);
  const [nutrition, setNutrition] = useState<NutritionPlan | null>(null);
  const [history, setHistory] = useState<WorkoutHistoryGroup[]>([]);
  const [progress, setProgress] = useState<ExerciseProgressRecord[]>([]);
  const [adherence, setAdherence] = useState<NutritionAdherence | null>(null);
  const [selectedDayId, setSelectedDayId] = useState("");
  const [selectedExerciseId, setSelectedExerciseId] = useState("");
  const [workoutDrafts, setWorkoutDrafts] = useState<WorkoutDraftMap>({});
  const [mealStatuses, setMealStatuses] = useState<Record<string, "DONE" | "SKIPPED">>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [workoutError, setWorkoutError] = useState<string | null>(null);
  const [nutritionError, setNutritionError] = useState<string | null>(null);
  const [isSubmittingWorkout, setIsSubmittingWorkout] = useState(false);
  const [trackingMealId, setTrackingMealId] = useState<string | null>(null);

  const completedDayIds = useMemo(() => getCompletedDayIds(history), [history]);
  const fallbackSelectedDay =
    plan?.days.find((day) => !completedDayIds.has(day.id)) ?? plan?.days[0] ?? null;

  const selectedDay = useMemo(
    () => plan?.days.find((day) => day.id === selectedDayId) ?? fallbackSelectedDay,
    [fallbackSelectedDay, plan, selectedDayId]
  );

  const selectedProgress = useMemo(() => {
    if (progress.length === 0) {
      return null;
    }

    return (
      progress.find((record) => record.exerciseId === selectedExerciseId) ?? progress[0] ?? null
    );
  }, [progress, selectedExerciseId]);

  useEffect(() => {
    let isMounted = true;

    async function loadDashboard() {
      try {
        const currentUser = await getCurrentUser();

        const [nextPlan, nextNutrition, nextHistory, nextProgress, nextAdherence] =
          await Promise.all([
            getPlayerPlan(currentUser.id),
            getPlayerNutrition(currentUser.id),
            getPlayerWorkoutHistory(currentUser.id),
            getPlayerProgress(currentUser.id),
            getNutritionAdherence(currentUser.id)
          ]);

        if (!isMounted) {
          return;
        }

        setPlayerId(currentUser.id);
        setPlayerName(currentUser.name);
        setPlan(nextPlan);
        setNutrition(nextNutrition);
        setHistory(nextHistory);
        setProgress(nextProgress);
        setAdherence(nextAdherence);
      } catch (loadError) {
        if (isMounted) {
          setError(loadError instanceof Error ? loadError.message : "Unable to load dashboard.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void loadDashboard();

    return () => {
      isMounted = false;
    };
  }, []);

  const completedDays = completedDayIds.size;
  const totalDays = plan?.days.length ?? 0;
  const totalSessions = history.reduce((sum, group) => sum + group.sessions.length, 0);
  const weeklyNutrition = adherence?.weeklyAdherence.completionPercentage ?? 0;
  const progressPathWeight = buildProgressPath(selectedProgress?.history ?? [], "weight");
  const progressPathReps = buildProgressPath(selectedProgress?.history ?? [], "reps");

  function updateWorkoutDraft(
    dayId: string,
    exerciseId: string,
    field: "notes" | "reps" | "weight",
    value: string
  ) {
    setWorkoutDrafts((currentDrafts) => ({
      ...currentDrafts,
      [dayId]: {
        ...(currentDrafts[dayId] ?? {}),
        [exerciseId]: {
          notes: currentDrafts[dayId]?.[exerciseId]?.notes ?? "",
          reps: currentDrafts[dayId]?.[exerciseId]?.reps ?? "",
          weight: currentDrafts[dayId]?.[exerciseId]?.weight ?? "",
          [field]: value
        }
      }
    }));
  }

  async function handleWorkoutSubmit() {
    if (!playerId || !plan || !selectedDay) {
      return;
    }

    const dayDraft = workoutDrafts[selectedDay.id] ?? {};
    const exercises = selectedDay.exercises
      .map((exercise) => {
        const draft = dayDraft[exercise.id];
        const nextWeight = draft?.weight?.trim();
        const nextReps = draft?.reps?.trim();
        const nextNotes = draft?.notes?.trim();

        if (!nextWeight && !nextReps && !nextNotes) {
          return null;
        }

        return {
          exerciseId: exercise.id,
          notes: nextNotes || undefined,
          reps: nextReps ? Number.parseInt(nextReps, 10) : undefined,
          weight: nextWeight ? Number.parseFloat(nextWeight) : undefined
        };
      })
      .filter((exercise): exercise is NonNullable<typeof exercise> => Boolean(exercise));

    if (exercises.length === 0) {
      setWorkoutError("Enter at least one exercise result before submitting.");
      return;
    }

    setIsSubmittingWorkout(true);
    setWorkoutError(null);

    try {
      await submitWorkout({
        dayId: selectedDay.id,
        exercises,
        planId: plan.id,
        playerId
      });

      const [nextHistory, nextProgress] = await Promise.all([
        getPlayerWorkoutHistory(playerId),
        getPlayerProgress(playerId)
      ]);

      setHistory(nextHistory);
      setProgress(nextProgress);
      setWorkoutDrafts((currentDrafts) => ({
        ...currentDrafts,
        [selectedDay.id]: {}
      }));
    } catch (submissionError) {
      setWorkoutError(
        submissionError instanceof Error
          ? submissionError.message
          : "Unable to submit workout."
      );
    } finally {
      setIsSubmittingWorkout(false);
    }
  }

  async function handleTrackMeal(mealId: string, dayId: string, status: "DONE" | "SKIPPED") {
    if (!playerId) {
      return;
    }

    setTrackingMealId(mealId);
    setNutritionError(null);

    try {
      await trackNutrition({
        dayId,
        mealId,
        playerId,
        status
      });

      const nextAdherence = await getNutritionAdherence(playerId);
      setAdherence(nextAdherence);
      setMealStatuses((currentStatuses) => ({
        ...currentStatuses,
        [mealId]: status
      }));
    } catch (trackingError) {
      setNutritionError(
        trackingError instanceof Error
          ? trackingError.message
          : "Unable to update meal tracking."
      );
    } finally {
      setTrackingMealId(null);
    }
  }

  if (isLoading) {
    return <Card className="p-8 text-center">Loading player dashboard...</Card>;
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
        description="Your current training block, nutrition plan, and logged performance are all coming from the live backend."
        eyebrow="Player Dashboard"
        title={`Welcome ${playerName}`}
      />

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          {
            detail: plan?.name ?? "No plan assigned",
            label: "Current Plan",
            value: plan ? `${plan.days.length} days` : "--"
          },
          {
            detail: totalDays > 0 ? `${completedDays} of ${totalDays} training days completed` : "No training days yet",
            label: "Days Completed",
            value: `${completedDays}/${totalDays}`
          },
          {
            detail: "Workout sessions sent to the backend",
            label: "Logged Sessions",
            value: String(totalSessions)
          },
          {
            detail: "Weekly nutrition adherence",
            label: "Nutrition",
            value: `${weeklyNutrition.toFixed(0)}%`
          }
        ].map((card) => (
          <Card className="p-5" key={card.label}>
            <div className="text-sm font-semibold text-white/55">{card.label}</div>
            <div className="mt-3 text-3xl font-black text-white">{card.value}</div>
            <p className="mt-3 text-sm text-white/58">{card.detail}</p>
          </Card>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[22rem_1fr]" id="training">
        <Card className="p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-2xl">Training Days</h2>
            <div className="text-xs font-black uppercase tracking-[0.18em] text-brand-orange">
              {plan?.name ?? "No plan"}
            </div>
          </div>
          <div className="mt-5 space-y-3">
            {plan?.days.length ? (
              plan.days.map((day) => {
                const isCompleted = completedDayIds.has(day.id);

                return (
                  <button
                    className={`block w-full rounded-md border p-4 text-left transition ${
                      selectedDay?.id === day.id
                        ? "border-brand-orange/40 bg-brand-orange/10"
                        : "border-white/10 bg-white/[0.03] hover:border-brand-orange/30"
                    }`}
                    key={day.id}
                    onClick={() => setSelectedDayId(day.id)}
                    type="button"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <div className="font-bold text-white">{getDayLabel(day)}</div>
                        <div className="mt-1 text-xs text-white/55">
                          {day.exercises.length} exercises
                        </div>
                      </div>
                      <span
                        className={`rounded-md px-2 py-1 text-[10px] font-black uppercase tracking-[0.16em] ${
                          isCompleted
                            ? "border border-emerald-500/35 bg-emerald-500/10 text-emerald-200"
                            : "border border-white/10 bg-white/[0.04] text-white/55"
                        }`}
                      >
                        {isCompleted ? "Completed" : "Open"}
                      </span>
                    </div>
                  </button>
                );
              })
            ) : (
              <div className="rounded-md border border-dashed border-white/10 p-4 text-sm text-white/45">
                No assigned plan yet.
              </div>
            )}
          </div>
        </Card>

        <Card className="p-5">
          {selectedDay ? (
            <>
              <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <div className="text-sm font-black uppercase tracking-[0.18em] text-brand-orange">
                    Active Day
                  </div>
                  <h2 className="mt-2 text-3xl">{getDayLabel(selectedDay)}</h2>
                  <p className="mt-2 text-sm text-white/58">
                    Log the exercises you completed for this training day.
                  </p>
                </div>
                {completedDayIds.has(selectedDay.id) ? (
                  <span className="rounded-md border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-xs font-black uppercase tracking-[0.16em] text-emerald-200">
                    Already logged
                  </span>
                ) : null}
              </div>

              <div className="mt-6 space-y-4">
                {selectedDay.exercises.map((exercise) => {
                  const draft = workoutDrafts[selectedDay.id]?.[exercise.id];

                  return (
                    <div className="rounded-md border border-white/10 bg-white/[0.03] p-4" key={exercise.id}>
                      <div className="flex flex-col gap-2 lg:flex-row lg:items-start lg:justify-between">
                        <div>
                          <h3 className="text-xl text-white">{exercise.name}</h3>
                          <p className="mt-1 text-sm text-white/58">
                            {exercise.sets} sets
                            {exercise.reps ? ` x ${exercise.reps} reps` : ""}
                            {exercise.time ? ` x ${exercise.time}` : ""}
                            {exercise.rest ? ` | Rest ${exercise.rest}` : ""}
                            {exercise.intensity ? ` | ${exercise.intensity}` : ""}
                          </p>
                          {exercise.notes ? (
                            <p className="mt-2 text-sm text-white/58">{exercise.notes}</p>
                          ) : null}
                        </div>
                      </div>

                      <div className="mt-4 grid gap-4 md:grid-cols-3">
                        <Input
                          id={`weight-${exercise.id}`}
                          label="Weight"
                          onChange={(event) =>
                            updateWorkoutDraft(
                              selectedDay.id,
                              exercise.id,
                              "weight",
                              event.target.value
                            )
                          }
                          placeholder="80"
                          type="number"
                          value={draft?.weight ?? ""}
                        />
                        <Input
                          id={`reps-${exercise.id}`}
                          label="Actual Reps"
                          onChange={(event) =>
                            updateWorkoutDraft(
                              selectedDay.id,
                              exercise.id,
                              "reps",
                              event.target.value
                            )
                          }
                          placeholder="8"
                          type="number"
                          value={draft?.reps ?? ""}
                        />
                        <Input
                          id={`notes-${exercise.id}`}
                          label="Notes"
                          onChange={(event) =>
                            updateWorkoutDraft(
                              selectedDay.id,
                              exercise.id,
                              "notes",
                              event.target.value
                            )
                          }
                          placeholder="Felt strong in the final set"
                          value={draft?.notes ?? ""}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {workoutError ? (
                <div className="mt-4 rounded-md border border-brand-orange/40 bg-brand-orange/10 px-4 py-3 text-sm font-semibold text-brand-orange">
                  {workoutError}
                </div>
              ) : null}

              <div className="mt-6 flex justify-end">
                <Button disabled={isSubmittingWorkout} onClick={() => void handleWorkoutSubmit()}>
                  {isSubmittingWorkout ? "Submitting..." : "Submit Workout"}
                </Button>
              </div>
            </>
          ) : (
            <div className="p-6 text-center text-sm text-white/55">
              No plan day is available yet.
            </div>
          )}
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_22rem]" id="nutrition">
        <Card className="p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <div className="text-sm font-black uppercase tracking-[0.18em] text-brand-orange">
                Current Nutrition Day
              </div>
              <h2 className="mt-2 text-3xl">
                {nutrition?.currentDay ? `Day ${nutrition.currentDay.order}` : "No nutrition plan"}
              </h2>
              <p className="mt-2 text-sm text-white/58">
                Track meals against the plan assigned to your account.
              </p>
            </div>
            <div className="rounded-md border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-white/62">
              {nutrition?.name ?? "Not assigned"}
            </div>
          </div>

          {nutrition?.currentDay ? (
            <div className="mt-6 space-y-4">
              {nutrition.currentDay.meals.map((meal) => {
                const localStatus = mealStatuses[meal.id];

                return (
                  <div className="rounded-md border border-white/10 bg-white/[0.03] p-4" key={meal.id}>
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                      <div>
                        <h3 className="text-xl text-white">{meal.mealName}</h3>
                        <div className="mt-3 space-y-2">
                          {meal.foodItems.map((item) => (
                            <div
                              className="rounded-md border border-white/10 bg-surface-ink/60 px-3 py-2 text-sm text-white/68"
                              key={item.id}
                            >
                              <div className="font-semibold text-white">
                                {item.foodName} - {item.quantity}
                              </div>
                              <div className="mt-1 text-xs text-white/50">
                                {item.calories ? `${item.calories} kcal` : "Calories n/a"}
                                {item.protein ? ` | ${item.protein}g protein` : ""}
                                {item.carbs ? ` | ${item.carbs}g carbs` : ""}
                                {item.fats ? ` | ${item.fats}g fats` : ""}
                              </div>
                              {item.notes ? (
                                <div className="mt-1 text-xs text-white/45">{item.notes}</div>
                              ) : null}
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <Button
                          disabled={trackingMealId === meal.id}
                          onClick={() =>
                            void handleTrackMeal(meal.id, nutrition.currentDay!.id, "DONE")
                          }
                        >
                          {trackingMealId === meal.id && localStatus !== "SKIPPED"
                            ? "Saving..."
                            : "Mark Done"}
                        </Button>
                        <Button
                          disabled={trackingMealId === meal.id}
                          onClick={() =>
                            void handleTrackMeal(meal.id, nutrition.currentDay!.id, "SKIPPED")
                          }
                          variant="secondary"
                        >
                          {trackingMealId === meal.id && localStatus === "SKIPPED"
                            ? "Saving..."
                            : "Skip"}
                        </Button>
                      </div>
                    </div>

                    {localStatus ? (
                      <div className="mt-3 text-xs font-black uppercase tracking-[0.16em] text-brand-orange">
                        {localStatus}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="mt-6 rounded-md border border-dashed border-white/10 p-4 text-sm text-white/45">
              No nutrition plan is assigned yet.
            </div>
          )}

          {nutritionError ? (
            <div className="mt-4 rounded-md border border-brand-orange/40 bg-brand-orange/10 px-4 py-3 text-sm font-semibold text-brand-orange">
              {nutritionError}
            </div>
          ) : null}
        </Card>

        <Card className="p-5">
          <h2 className="text-2xl">Adherence</h2>
          <div className="mt-5 space-y-4">
            <div className="rounded-md border border-white/10 bg-white/[0.03] p-4">
              <div className="text-sm font-semibold text-white/55">Weekly Completion</div>
              <div className="mt-3 text-3xl font-black text-white">
                {weeklyNutrition.toFixed(0)}%
              </div>
            </div>
            <div className="rounded-md border border-white/10 bg-white/[0.03] p-4">
              <div className="text-sm font-semibold text-white/55">Meals Completed</div>
              <div className="mt-3 text-3xl font-black text-white">
                {adherence?.weeklyAdherence.completedMeals ?? 0}/
                {adherence?.weeklyAdherence.totalMeals ?? 0}
              </div>
            </div>
            <div className="rounded-md border border-white/10 bg-white/[0.03] p-4">
              <div className="text-sm font-semibold text-white/55">Window</div>
              <div className="mt-3 text-sm text-white/68">
                {adherence?.weeklyAdherence.windowStart ?? "--"} to{" "}
                {adherence?.weeklyAdherence.windowEnd ?? "--"}
              </div>
            </div>
          </div>
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_24rem]" id="progress">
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
                Workout history is pulled live from your submitted sessions.
              </p>
            </div>
            <SelectField
              id="progress-exercise"
              label="Exercise"
              onChange={(event) => setSelectedExerciseId(event.target.value)}
              options={
                progress.length > 0
                  ? progress.map((record) => ({
                      label: record.exerciseName,
                      value: record.exerciseId
                    }))
                  : [{ label: "No logged exercises", value: "" }]
              }
              value={selectedProgress?.exerciseId ?? ""}
            />
          </div>

          <div className="mt-6 rounded-md border border-white/10 bg-surface-ink/60 p-4">
            {selectedProgress && selectedProgress.history.length > 0 ? (
              <>
                <svg className="h-64 w-full" role="img" viewBox="0 0 100 100">
                  <title>Exercise progress</title>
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
                  {progressPathWeight ? (
                    <path
                      d={progressPathWeight}
                      fill="none"
                      stroke="#ff6b00"
                      strokeLinecap="round"
                      strokeWidth="2.4"
                    />
                  ) : null}
                  {progressPathReps ? (
                    <path
                      d={progressPathReps}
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
                No submitted exercise history yet.
              </div>
            )}
          </div>

          <div className="mt-6 space-y-3">
            {history.slice(0, 3).map((group) => (
              <div className="rounded-md border border-white/10 bg-white/[0.03] p-4" key={group.date}>
                <div className="flex items-center justify-between gap-3">
                  <div className="font-bold text-white">{formatShortDate(group.date)}</div>
                  <div className="text-xs font-bold uppercase tracking-[0.16em] text-white/45">
                    {group.sessions.length} sessions
                  </div>
                </div>
                <div className="mt-3 space-y-2">
                  {group.sessions.map((session) => (
                    <div className="text-sm text-white/62" key={session.id}>
                      {session.exercises
                        .map((exercise) =>
                          `${exercise.name}${exercise.weight ? ` ${exercise.weight}kg` : ""}${
                            exercise.reps ? ` x ${exercise.reps}` : ""
                          }`
                        )
                        .join(" | ")}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-2xl">Recent Stats</h2>
          <div className="mt-5 space-y-4">
            <div className="rounded-md border border-white/10 bg-white/[0.03] p-4">
              <div className="text-sm font-semibold text-white/55">Completed Days</div>
              <div className="mt-3 text-3xl font-black text-white">{completedDays}</div>
            </div>
            <div className="rounded-md border border-white/10 bg-white/[0.03] p-4">
              <div className="text-sm font-semibold text-white/55">Tracked Exercises</div>
              <div className="mt-3 text-3xl font-black text-white">{progress.length}</div>
            </div>
            <div className="rounded-md border border-white/10 bg-white/[0.03] p-4">
              <div className="text-sm font-semibold text-white/55">Latest Training Day</div>
              <div className="mt-3 text-sm text-white/68">
                {history[0]?.date ? formatShortDate(history[0].date) : "No sessions yet"}
              </div>
            </div>
          </div>
        </Card>
      </section>
    </div>
  );
}
