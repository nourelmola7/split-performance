"use client";

import { useMemo, useState } from "react";

import { SelectField } from "@/components/admin/SelectField";
import { Card } from "@/components/ui/Card";
import {
  averageReadiness,
  getExerciseNames,
  getProgressPoints
} from "@/lib/coach/insights";
import type {
  CoachPlayer,
  PlayerReadinessEntry,
  PlayerWorkoutLog,
  ProgressPoint
} from "@/lib/coach/types";

type ProgressInsightsCardProps = {
  player: CoachPlayer;
  readinessEntries: PlayerReadinessEntry[];
  workoutLogs: PlayerWorkoutLog[];
};

function createProgressPath(points: ProgressPoint[], key: "weight" | "reps") {
  if (points.length === 0) {
    return "";
  }

  const values = points.map((point) => point[key]);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = Math.max(max - min, 1);

  return points
    .map((point, index) => {
      const x = points.length === 1 ? 50 : (index / (points.length - 1)) * 100;
      const y = 90 - ((point[key] - min) / range) * 70;

      return `${index === 0 ? "M" : "L"} ${x} ${y}`;
    })
    .join(" ");
}

export function ProgressInsightsCard({
  player,
  readinessEntries,
  workoutLogs
}: ProgressInsightsCardProps) {
  const exerciseNames = useMemo(() => getExerciseNames(workoutLogs), [workoutLogs]);
  const [selectedExercise, setSelectedExercise] = useState("");
  const activeExercise = exerciseNames.includes(selectedExercise)
    ? selectedExercise
    : exerciseNames[0] ?? "";
  const progressPoints = useMemo(
    () => getProgressPoints(workoutLogs, activeExercise),
    [activeExercise, workoutLogs]
  );

  const weightPath = createProgressPath(progressPoints, "weight");
  const repsPath = createProgressPath(progressPoints, "reps");
  const readinessAverage = averageReadiness(readinessEntries);

  return (
    <div className="space-y-5">
      <Card className="p-5">
        <div className="grid gap-4 lg:grid-cols-[1fr_18rem] lg:items-start">
          <div>
            <h2 className="text-2xl">Progress Tracking</h2>
            <p className="mt-2 text-sm">
              Review exercise trends, readiness, consistency, and missed-session risk.
            </p>
          </div>
          <SelectField
            id="progress-exercise"
            label="Exercise"
            onChange={(event) => setSelectedExercise(event.target.value)}
            options={
              exerciseNames.length > 0
                ? exerciseNames.map((exercise) => ({ label: exercise, value: exercise }))
                : [{ label: "No exercise logs", value: "" }]
            }
            value={activeExercise}
          />
        </div>

        <div className="mt-6 rounded-md border border-white/10 bg-surface-ink p-4">
          {progressPoints.length > 0 ? (
            <svg className="h-64 w-full" role="img" viewBox="0 0 100 100">
              <title>Exercise progress chart</title>
              <line stroke="rgba(255,255,255,0.12)" strokeWidth="0.5" x1="0" x2="100" y1="90" y2="90" />
              <line stroke="rgba(255,255,255,0.12)" strokeWidth="0.5" x1="0" x2="0" y1="10" y2="90" />
              <path d={weightPath} fill="none" stroke="#ff6b00" strokeLinecap="round" strokeWidth="2.5" />
              <path d={repsPath} fill="none" stroke="#f5f5f5" strokeDasharray="4 4" strokeLinecap="round" strokeWidth="1.8" />
            </svg>
          ) : (
            <div className="flex h-64 items-center justify-center text-sm text-surface-muted">
              No progress data for this exercise yet.
            </div>
          )}
          <div className="mt-3 flex flex-wrap gap-4 text-xs font-bold text-surface-muted">
            <span className="text-brand-orange">Weight progression</span>
            <span className="text-white">Reps progression</span>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="p-5">
          <div className="text-sm font-semibold text-surface-muted">Average Readiness</div>
          <div className="mt-3 text-3xl font-black text-white">{readinessAverage}/10</div>
        </Card>
        <Card className="p-5">
          <div className="text-sm font-semibold text-surface-muted">Workout Consistency</div>
          <div className="mt-3 text-3xl font-black text-white">{player.workoutConsistency}%</div>
        </Card>
        <Card className="p-5">
          <div className="text-sm font-semibold text-surface-muted">Recent Missed Sessions</div>
          <div className="mt-3 text-3xl font-black text-brand-orange">{player.missedSessions}</div>
        </Card>
      </div>
    </div>
  );
}
