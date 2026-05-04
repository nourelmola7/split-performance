import { StatusBadge } from "@/components/admin/StatusBadge";
import { Card } from "@/components/ui/Card";
import {
  getPlayerReadiness,
  getPlayerWorkoutLogs
} from "@/lib/coach/insights";
import type {
  CoachPlayer,
  PlayerReadinessEntry,
  PlayerWorkoutLog
} from "@/lib/coach/types";

type PlayerProfilePanelProps = {
  player: CoachPlayer;
  readinessEntries: PlayerReadinessEntry[];
  workoutLogs: PlayerWorkoutLog[];
};

export function PlayerProfilePanel({
  player,
  readinessEntries,
  workoutLogs
}: PlayerProfilePanelProps) {
  const playerReadiness = getPlayerReadiness(readinessEntries, player.id).slice(0, 3);
  const playerWorkoutLogs = getPlayerWorkoutLogs(workoutLogs, player.id).slice(0, 4);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 xl:grid-cols-[1fr_0.8fr]">
        <Card className="p-5">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-3xl">{player.name}</h2>
            <StatusBadge status={player.status} />
          </div>
          <p className="mt-4 leading-7">{player.bio}</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {[
              ["Sport Type", player.sportType],
              ["Nearest Competition", player.nearestCompetition],
              ["Current Plan", player.currentPlan],
              ["Nutrition Plan", player.currentNutritionPlan ?? "Nutrition plan placeholder"]
            ].map(([label, value]) => (
              <div className="rounded-md border border-white/10 bg-white/[0.03] p-4" key={label}>
                <div className="text-xs font-black uppercase text-surface-muted">{label}</div>
                <div className="mt-2 font-bold text-white">{value}</div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="text-2xl">Attention Snapshot</h3>
          <div className="mt-4 space-y-3">
            <div className="rounded-md border border-white/10 bg-white/[0.03] p-4">
              <div className="text-xs font-black uppercase text-surface-muted">Weekly Completion</div>
              <div className="mt-2 text-3xl font-black text-white">{player.weeklyCompletion}%</div>
            </div>
            <div className="rounded-md border border-white/10 bg-white/[0.03] p-4">
              <div className="text-xs font-black uppercase text-surface-muted">Injury Notes</div>
              <p className="mt-2 text-sm">{player.injuryNotes || "No current injury notes."}</p>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card className="p-5">
          <h3 className="text-2xl">Recent Readiness Check-ins</h3>
          <div className="mt-4 space-y-3">
            {playerReadiness.length > 0 ? (
              playerReadiness.map((entry) => (
                <div className="rounded-md border border-white/10 bg-white/[0.03] p-4" key={entry.id}>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="font-bold text-white">{entry.date}</div>
                    <div className="text-sm text-surface-muted">
                      Avg {(entry.sleep + entry.nutrition + entry.mood + entry.energy) / 4}/10
                    </div>
                  </div>
                  <p className="mt-2 text-sm">{entry.notes ?? "No note submitted."}</p>
                </div>
              ))
            ) : (
              <p className="text-sm">No readiness entries yet.</p>
            )}
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="text-2xl">Recent Workout Logs</h3>
          <div className="mt-4 space-y-3">
            {playerWorkoutLogs.length > 0 ? (
              playerWorkoutLogs.map((log) => (
                <div className="rounded-md border border-white/10 bg-white/[0.03] p-4" key={log.id}>
                  <div className="font-bold text-white">{log.exercise}</div>
                  <p className="mt-1 text-sm">
                    {log.date} - {log.weight} kg x {log.reps}
                  </p>
                  {log.note ? <p className="mt-2 text-sm">{log.note}</p> : null}
                </div>
              ))
            ) : (
              <p className="text-sm">No workout logs yet.</p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
