import { apiRequest } from "@/lib/api/client";

type ApiRole = "ADMIN" | "COACH" | "PLAYER";
type NutritionTrackingStatus = "DONE" | "SKIPPED";

type ApiUser = {
  createdAt: string;
  id: string;
  name: string;
  role: ApiRole;
  username: string;
};

type ApiPlanExercise = {
  id: string;
  order: number;
  name: string;
  sets: number;
  reps: number | null;
  time: string | null;
  rest: string | null;
  intensity: string | null;
  notes: string | null;
};

type ApiPlanDay = {
  id: string;
  order: number;
  exercises: ApiPlanExercise[];
};

type ApiPlanWeek = {
  id: string;
  order: number;
  days: ApiPlanDay[];
};

type ApiPlanMonth = {
  id: string;
  order: number;
  weeks: ApiPlanWeek[];
};

type ApiPlayerPlan = {
  createdAt: string;
  id: string;
  isTemplate: boolean;
  months: ApiPlanMonth[];
  name: string;
};

type ApiWorkoutHistoryGroup = {
  date: string;
  sessions: ApiWorkoutSession[];
};

type ApiWorkoutSession = {
  createdAt: string;
  day: {
    id: string;
    order: number;
    week: {
      id: string;
      month: {
        id: string;
        order: number;
      };
      order: number;
    };
  };
  dayId: string;
  exercises: Array<{
    createdAt: string;
    exercise: {
      id: string;
      intensity: string | null;
      name: string;
      notes: string | null;
      reps: number | null;
      rest: string | null;
      sets: number;
      time: string | null;
    };
    exerciseId: string;
    id: string;
    notes: string | null;
    reps: number | null;
    sessionId: string;
    weight: number | null;
  }>;
  id: string;
  plan: {
    createdAt: string;
    id: string;
    isTemplate: boolean;
    name: string;
  };
  planId: string;
  player: ApiUser;
  playerId: string;
};

type ApiProgressRecord = {
  exerciseId: string;
  exerciseName: string;
  history: Array<{
    date: string;
    dayId: string;
    notes: string | null;
    planId: string;
    reps: number | null;
    sessionId: string;
    weight: number | null;
  }>;
};

type ApiNutritionPlan = {
  createdAt: string;
  days: ApiNutritionDay[];
  id: string;
  isTemplate: boolean;
  name: string;
};

type ApiNutritionDay = {
  id: string;
  meals: ApiMeal[];
  order: number;
};

type ApiMeal = {
  foodItems: ApiFoodItem[];
  id: string;
  mealName: string;
  order: number;
};

type ApiFoodItem = {
  calories: number | null;
  carbs: number | null;
  fats: number | null;
  foodName: string;
  id: string;
  notes: string | null;
  order: number;
  protein: number | null;
  quantity: string;
};

type ApiNutritionAdherence = {
  dailyCompletion: Array<{
    completedMeals: number;
    completionPercentage: number;
    date: string;
    skippedMeals: number;
    totalMeals: number;
  }>;
  weeklyAdherence: {
    completedMeals: number;
    completionPercentage: number;
    totalMeals: number;
    windowEnd: string;
    windowStart: string;
  };
};

type ApiPlayerAnalytics = {
  averageReadinessScore: number;
  player: {
    id: string;
    name: string;
    username: string;
  };
  progress: ApiProgressRecord[];
  readinessEntries: number;
  workoutCompletion: {
    completedDays: number;
    totalDays: number;
    workoutCompletionPercentage: number;
  };
};

export type CurrentUser = {
  id: string;
  name: string;
  role: ApiRole;
  username: string;
};

export type PlayerPlanExercise = {
  id: string;
  order: number;
  name: string;
  sets: number;
  reps: number | null;
  time: string | null;
  rest: string | null;
  intensity: string | null;
  notes: string | null;
};

export type PlayerPlanDay = {
  id: string;
  order: number;
  exercises: PlayerPlanExercise[];
  monthOrder: number;
  weekOrder: number;
};

export type PlayerPlan = {
  createdAt: string;
  days: PlayerPlanDay[];
  id: string;
  isTemplate: boolean;
  name: string;
};

export type WorkoutHistoryGroup = {
  date: string;
  sessions: Array<{
    createdAt: string;
    dayId: string;
    exercises: Array<{
      exerciseId: string;
      id: string;
      name: string;
      notes: string | null;
      reps: number | null;
      weight: number | null;
    }>;
    id: string;
    planId: string;
  }>;
};

export type ExerciseProgressRecord = {
  exerciseId: string;
  exerciseName: string;
  history: Array<{
    date: string;
    dayId: string;
    notes: string | null;
    planId: string;
    reps: number | null;
    sessionId: string;
    weight: number | null;
  }>;
};

export type NutritionPlan = {
  currentDay: NutritionPlanDay | null;
  days: NutritionPlanDay[];
  id: string;
  name: string;
};

export type NutritionPlanDay = {
  id: string;
  meals: NutritionMeal[];
  order: number;
};

export type NutritionMeal = {
  foodItems: NutritionFoodItem[];
  id: string;
  mealName: string;
  order: number;
};

export type NutritionFoodItem = {
  calories: number | null;
  carbs: number | null;
  fats: number | null;
  foodName: string;
  id: string;
  notes: string | null;
  protein: number | null;
  quantity: string;
};

export type NutritionAdherence = ApiNutritionAdherence;

export type PlayerAnalytics = {
  averageReadinessScore: number;
  player: {
    id: string;
    name: string;
    username: string;
  };
  progress: ExerciseProgressRecord[];
  readinessEntries: number;
  workoutCompletion: {
    completedDays: number;
    totalDays: number;
    workoutCompletionPercentage: number;
  };
};

export async function getCurrentUser() {
  return apiRequest<CurrentUser>("/auth/me");
}

export async function getPlayerPlan(playerId: string) {
  const plan = await apiRequest<ApiPlayerPlan | null>(`/players/${playerId}/plan`);
  return mapPlayerPlan(plan);
}

export async function submitWorkout(payload: {
  dayId: string;
  exercises: Array<{
    exerciseId: string;
    notes?: string;
    reps?: number;
    weight?: number;
  }>;
  planId: string;
  playerId: string;
}) {
  return apiRequest<ApiWorkoutSession>("/workouts/submit", {
    body: payload,
    method: "POST"
  });
}

export async function getPlayerWorkoutHistory(playerId: string) {
  const history = await apiRequest<ApiWorkoutHistoryGroup[]>(`/players/${playerId}/workouts`);
  return history.map((group) => ({
    date: group.date,
    sessions: group.sessions.map((session) => ({
      createdAt: session.createdAt,
      dayId: session.dayId,
      exercises: session.exercises.map((exercise) => ({
        exerciseId: exercise.exerciseId,
        id: exercise.id,
        name: exercise.exercise.name,
        notes: exercise.notes,
        reps: exercise.reps,
        weight: exercise.weight
      })),
      id: session.id,
      planId: session.planId
    }))
  }));
}

export async function getPlayerProgress(playerId: string) {
  const progress = await apiRequest<ApiProgressRecord[]>(`/players/${playerId}/progress`);
  return progress.map((record) => ({
    exerciseId: record.exerciseId,
    exerciseName: record.exerciseName,
    history: record.history
  }));
}

export async function getPlayerNutrition(playerId: string) {
  const plan = await apiRequest<ApiNutritionPlan | null>(`/players/${playerId}/nutrition`);
  return mapNutritionPlan(plan);
}

export async function trackNutrition(payload: {
  dayId: string;
  mealId: string;
  playerId: string;
  status: NutritionTrackingStatus;
}) {
  return apiRequest<{
    day: {
      id: string;
      order: number;
    };
    id: string;
    meal: {
      id: string;
      mealName: string;
    };
    status: NutritionTrackingStatus;
  }>("/nutrition/track", {
    body: payload,
    method: "POST"
  });
}

export async function getNutritionAdherence(playerId: string) {
  return apiRequest<ApiNutritionAdherence>(`/players/${playerId}/nutrition/adherence`);
}

export async function getPlayerAnalytics(playerId: string) {
  const analytics = await apiRequest<ApiPlayerAnalytics>(`/analytics/player/${playerId}`);
  return {
    averageReadinessScore: analytics.averageReadinessScore,
    player: analytics.player,
    progress: analytics.progress.map((record) => ({
      exerciseId: record.exerciseId,
      exerciseName: record.exerciseName,
      history: record.history
    })),
    readinessEntries: analytics.readinessEntries,
    workoutCompletion: analytics.workoutCompletion
  };
}

function mapPlayerPlan(plan: ApiPlayerPlan | null): PlayerPlan | null {
  if (!plan) {
    return null;
  }

  const days = plan.months.flatMap((month) =>
    month.weeks.flatMap((week) =>
      week.days.map((day) => ({
        id: day.id,
        order: day.order,
        exercises: day.exercises.map((exercise) => ({
          id: exercise.id,
          order: exercise.order,
          name: exercise.name,
          sets: exercise.sets,
          reps: exercise.reps,
          time: exercise.time,
          rest: exercise.rest,
          intensity: exercise.intensity,
          notes: exercise.notes
        })),
        monthOrder: month.order,
        weekOrder: week.order
      }))
    )
  );

  return {
    createdAt: plan.createdAt,
    days,
    id: plan.id,
    isTemplate: plan.isTemplate,
    name: plan.name
  };
}

function mapNutritionPlan(plan: ApiNutritionPlan | null): NutritionPlan | null {
  if (!plan) {
    return null;
  }

  const days = plan.days.map((day) => ({
    id: day.id,
    meals: day.meals.map((meal) => ({
      foodItems: meal.foodItems.map((item) => ({
        calories: item.calories,
        carbs: item.carbs,
        fats: item.fats,
        foodName: item.foodName,
        id: item.id,
        notes: item.notes,
        protein: item.protein,
        quantity: item.quantity
      })),
      id: meal.id,
      mealName: meal.mealName,
      order: meal.order
    })),
    order: day.order
  }));

  const currentDayIndex =
    days.length === 0 ? -1 : (new Date().getDay() + 6) % Math.max(days.length, 1);

  return {
    currentDay: currentDayIndex >= 0 ? days[currentDayIndex % days.length] : null,
    days,
    id: plan.id,
    name: plan.name
  };
}
