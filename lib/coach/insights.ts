import type {
  CoachPlayer,
  CoachTimelineEntry,
  PlayerReadinessEntry,
  PlayerWorkoutLog,
  ProgressPoint
} from "@/lib/coach/types";

export function playerNeedsAttention(player: CoachPlayer) {
  return Boolean(
    player.readinessAverage < 6 ||
      player.missedSessions > 0 ||
      player.injuryNotes ||
      player.status === "INJURED" ||
      player.status === "EXPIRED"
  );
}

export function getAttentionReasons(player: CoachPlayer) {
  const reasons: string[] = [];

  if (player.readinessAverage < 6) {
    reasons.push("Low readiness");
  }

  if (player.missedSessions > 0) {
    reasons.push(`${player.missedSessions} missed sessions`);
  }

  if (player.injuryNotes || player.status === "INJURED") {
    reasons.push("Injury note present");
  }

  if (player.status === "EXPIRED") {
    reasons.push("Expired subscription");
  }

  return reasons;
}

export function getPlayerReadiness(
  entries: PlayerReadinessEntry[],
  playerId: string
) {
  return entries.filter((entry) => entry.playerId === playerId);
}

export function getPlayerWorkoutLogs(logs: PlayerWorkoutLog[], playerId: string) {
  return logs.filter((log) => log.playerId === playerId);
}

export function getPlayerTimeline(entries: CoachTimelineEntry[], playerId: string) {
  return entries
    .filter((entry) => entry.playerId === playerId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function getExerciseNames(logs: PlayerWorkoutLog[]) {
  return Array.from(new Set(logs.map((log) => log.exercise)));
}

export function getProgressPoints(
  logs: PlayerWorkoutLog[],
  exerciseName: string
): ProgressPoint[] {
  return logs
    .filter((log) => log.exercise === exerciseName)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .map((log) => ({
      date: log.date,
      reps: log.reps,
      weight: log.weight
    }));
}

export function averageReadiness(entries: PlayerReadinessEntry[]) {
  if (entries.length === 0) {
    return 0;
  }

  const total = entries.reduce(
    (sum, entry) => sum + (entry.sleep + entry.nutrition + entry.mood + entry.energy) / 4,
    0
  );

  return Number((total / entries.length).toFixed(1));
}
