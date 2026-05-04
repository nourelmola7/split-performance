export type WorkoutItemType = "EXERCISE" | "CIRCUIT";
export type ExerciseTargetType = "REPS" | "TIME";

export type ExerciseLibraryItem = {
  id: string;
  name: string;
  videoUrl?: string;
};

export type ExerciseWorkoutItem = {
  id: string;
  type: "EXERCISE";
  exerciseId: string;
  sets: string;
  targetType: ExerciseTargetType;
  reps: string;
  time: string;
  tempo: string;
  rest: string;
  intensity: string;
  notes: string;
  videoUrl: string;
};

export type CircuitExercise = {
  id: string;
  exerciseId: string;
  order: number;
};

export type CircuitWorkoutItem = {
  id: string;
  type: "CIRCUIT";
  restBetweenCircuits: string;
  exercises: CircuitExercise[];
};

export type PlanWorkoutItem = ExerciseWorkoutItem | CircuitWorkoutItem;

export type PlanDay = {
  id: string;
  order: number;
  title?: string;
  workoutItems: PlanWorkoutItem[];
};

export type PlanWeek = {
  id: string;
  order: number;
  title?: string;
  days: PlanDay[];
};

export type PlanMonth = {
  id: string;
  order: number;
  title?: string;
  weeks: PlanWeek[];
};

export type WorkoutPlan = {
  id: string;
  name: string;
  isTemplate: boolean;
  assignedPlayerId?: string;
  months: PlanMonth[];
};
