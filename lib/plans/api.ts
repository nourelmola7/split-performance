import { apiRequest } from "@/lib/api/client";

type ApiRole = "ADMIN" | "COACH" | "PLAYER";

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

type ApiPlan = {
  id: string;
  name: string;
  isTemplate: boolean;
  createdAt: string;
  createdBy: {
    id: string;
    name: string;
    username: string;
    role: ApiRole;
    createdAt: string;
  };
  assignedPlayers: Array<{
    id: string;
    name: string;
    username: string;
    role: ApiRole;
    createdAt: string;
  }>;
  months: ApiPlanMonth[];
};

export type PlanExercise = {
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

export type PlanDay = {
  id: string;
  order: number;
  exercises: PlanExercise[];
};

export type PlanWeek = {
  id: string;
  order: number;
  days: PlanDay[];
};

export type PlanMonth = {
  id: string;
  order: number;
  weeks: PlanWeek[];
};

export type PlanPlayer = {
  id: string;
  name: string;
  username: string;
};

export type PlanRecord = {
  id: string;
  name: string;
  isTemplate: boolean;
  createdAt: string;
  createdBy: {
    id: string;
    name: string;
    username: string;
    role: ApiRole;
  };
  assignedPlayers: PlanPlayer[];
  months: PlanMonth[];
};

export type CreatePlanInput = {
  isTemplate: boolean;
  months: Array<{
    order: number;
    weeks: Array<{
      order: number;
      days: Array<{
        order: number;
        exercises: Array<{
          order: number;
          name: string;
          sets: number;
          reps?: number;
          time?: string;
          rest?: string;
          intensity?: string;
          notes?: string;
        }>;
      }>;
    }>;
  }>;
  name: string;
};

export async function getPlans() {
  const plans = await apiRequest<ApiPlan[]>("/plans");
  return plans.map(mapPlan);
}

export async function createPlan(input: CreatePlanInput) {
  const plan = await apiRequest<ApiPlan>("/plans", {
    body: input,
    method: "POST"
  });

  return mapPlan(plan);
}

export async function assignPlan(planId: string, playerId: string) {
  const plan = await apiRequest<ApiPlan>(`/plans/${planId}/assign`, {
    body: {
      playerId
    },
    method: "POST"
  });

  return mapPlan(plan);
}

function mapPlan(plan: ApiPlan): PlanRecord {
  return {
    id: plan.id,
    name: plan.name,
    isTemplate: plan.isTemplate,
    createdAt: plan.createdAt,
    createdBy: {
      id: plan.createdBy.id,
      name: plan.createdBy.name,
      username: plan.createdBy.username,
      role: plan.createdBy.role
    },
    assignedPlayers: plan.assignedPlayers.map((player) => ({
      id: player.id,
      name: player.name,
      username: player.username
    })),
    months: plan.months.map((month) => ({
      id: month.id,
      order: month.order,
      weeks: month.weeks.map((week) => ({
        id: week.id,
        order: week.order,
        days: week.days.map((day) => ({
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
          }))
        }))
      }))
    }))
  };
}
