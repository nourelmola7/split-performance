import type {
  CircuitExercise,
  CircuitWorkoutItem,
  ExerciseLibraryItem,
  ExerciseWorkoutItem,
  PlanDay,
  PlanMonth,
  PlanWeek,
  WorkoutItemType,
  WorkoutPlan
} from "@/lib/plans/types";

export function createId(prefix: string) {
  return `${prefix}-${crypto.randomUUID?.() ?? Date.now().toString(36)}`;
}

export function createPlan(name: string, isTemplate: boolean): WorkoutPlan {
  return {
    id: createId("plan"),
    isTemplate,
    months: [],
    name
  };
}

export function createMonth(order: number): PlanMonth {
  return {
    id: createId("month"),
    order,
    weeks: []
  };
}

export function createWeek(order: number): PlanWeek {
  return {
    days: [],
    id: createId("week"),
    order
  };
}

export function createDay(order: number): PlanDay {
  return {
    id: createId("day"),
    order,
    workoutItems: []
  };
}

export function createWorkoutItem(
  type: WorkoutItemType,
  exerciseLibrary: ExerciseLibraryItem[]
): ExerciseWorkoutItem | CircuitWorkoutItem {
  const defaultExerciseId = exerciseLibrary[0]?.id ?? "";

  if (type === "CIRCUIT") {
    return {
      exercises: [],
      id: createId("workout-item"),
      restBetweenCircuits: "60s",
      type: "CIRCUIT"
    };
  }

  return {
    exerciseId: defaultExerciseId,
    id: createId("workout-item"),
    intensity: "",
    notes: "",
    reps: "",
    rest: "",
    sets: "",
    targetType: "REPS",
    tempo: "",
    time: "",
    type: "EXERCISE",
    videoUrl: ""
  };
}

export function createCircuitExercise(
  order: number,
  exerciseLibrary: ExerciseLibraryItem[]
): CircuitExercise {
  return {
    exerciseId: exerciseLibrary[0]?.id ?? "",
    id: createId("circuit-exercise"),
    order
  };
}
