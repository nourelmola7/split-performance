import type { PlayerStatus } from "@/lib/admin/types";

export type CoachDashboardView = "PROFILE" | "COMMUNICATION" | "PROGRESS";
export type TimelineEntryType = "READINESS" | "WORKOUT" | "COACH_NOTE" | "PLAYER_NOTE";

export type CoachPlayer = {
  id: string;
  name: string;
  status: PlayerStatus;
  sportType: string;
  injuryNotes?: string;
  bio: string;
  nearestCompetition: string;
  currentPlan: string;
  currentNutritionPlan?: string;
  lastActivity: string;
  weeklyCompletion: number;
  readinessAverage: number;
  missedSessions: number;
  workoutConsistency: number;
};

export type PlayerReadinessEntry = {
  id: string;
  playerId: string;
  date: string;
  sleep: number;
  nutrition: number;
  mood: number;
  energy: number;
  notes?: string;
};

export type PlayerWorkoutLog = {
  id: string;
  playerId: string;
  date: string;
  exercise: string;
  weight: number;
  reps: number;
  note?: string;
};

export type CoachTimelineEntry = {
  id: string;
  playerId: string;
  type: TimelineEntryType;
  title: string;
  detail: string;
  createdAt: string;
};

export type CoachPlanPreview = {
  id: string;
  name: string;
  assignedPlayers: number;
  status: "ACTIVE" | "TEMPLATE";
};

export type ProgressPoint = {
  date: string;
  weight: number;
  reps: number;
};
