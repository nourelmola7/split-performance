"use client";

import { useState } from "react";

import { ActionButtons } from "@/components/plans/ActionButtons";
import { WeekBlock } from "@/components/plans/WeekBlock";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type {
  CircuitExercise,
  CircuitWorkoutItem,
  ExerciseLibraryItem,
  ExerciseWorkoutItem,
  PlanDay,
  PlanMonth,
  PlanWeek,
  WorkoutItemType
} from "@/lib/plans/types";

type MonthBlockProps = {
  exerciseLibrary: ExerciseLibraryItem[];
  month: PlanMonth;
  onAddDay: (weekId: string) => void;
  onAddWeek: () => void;
  onAddCircuitExercise: (weekId: string, dayId: string, workoutItemId: string) => void;
  onAddWorkoutItem: (weekId: string, dayId: string, type: WorkoutItemType) => void;
  onDelete: () => void;
  onDeleteCircuitExercise: (
    weekId: string,
    dayId: string,
    workoutItemId: string,
    circuitExerciseId: string,
    label: string
  ) => void;
  onDeleteDay: (weekId: string, day: PlanDay) => void;
  onDeleteWeek: (week: PlanWeek) => void;
  onDeleteWorkoutItem: (
    weekId: string,
    dayId: string,
    workoutItemId: string,
    label: string
  ) => void;
  onEdit: () => void;
  onEditDay: (weekId: string, day: PlanDay) => void;
  onEditWeek: (week: PlanWeek) => void;
  onMoveCircuitExercise: (
    weekId: string,
    dayId: string,
    workoutItemId: string,
    circuitExerciseId: string,
    direction: "UP" | "DOWN"
  ) => void;
  onUpdateCircuitExercise: (
    weekId: string,
    dayId: string,
    workoutItemId: string,
    circuitExerciseId: string,
    patch: Partial<CircuitExercise>
  ) => void;
  onUpdateCircuitItem: (
    weekId: string,
    dayId: string,
    workoutItemId: string,
    patch: Partial<CircuitWorkoutItem>
  ) => void;
  onUpdateExerciseItem: (
    weekId: string,
    dayId: string,
    workoutItemId: string,
    patch: Partial<ExerciseWorkoutItem>
  ) => void;
};

export function MonthBlock({
  exerciseLibrary,
  month,
  onAddCircuitExercise,
  onAddDay,
  onAddWeek,
  onAddWorkoutItem,
  onDelete,
  onDeleteCircuitExercise,
  onDeleteDay,
  onDeleteWeek,
  onDeleteWorkoutItem,
  onEdit,
  onEditDay,
  onEditWeek,
  onMoveCircuitExercise,
  onUpdateCircuitExercise,
  onUpdateCircuitItem,
  onUpdateExerciseItem
}: MonthBlockProps) {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <Card className="border-brand-orange/25 bg-brand-orange/5">
      <div className="flex items-center justify-between gap-4 p-5">
        <button
          className="min-w-0 flex-1 text-left"
          onClick={() => setIsOpen((current) => !current)}
          type="button"
        >
          <div className="text-xs font-black uppercase text-brand-orange">
            Month {month.order}
          </div>
          <h2 className="mt-1 truncate text-2xl">
            {month.title?.trim() || "Training Block"}
          </h2>
          <div className="mt-1 text-sm font-bold text-surface-muted">
            {isOpen ? "Collapse" : "Expand"}
          </div>
        </button>
        <ActionButtons
          deleteLabel={`Delete ${month.title?.trim() || `Month ${month.order}`}`}
          editLabel={`Edit ${month.title?.trim() || `Month ${month.order}`}`}
          onDelete={onDelete}
          onEdit={onEdit}
        />
      </div>

      {isOpen ? (
        <div className="space-y-4 border-t border-white/10 p-5">
          <Button onClick={onAddWeek} type="button" variant="secondary">
            Add Week
          </Button>
          {month.weeks.length > 0 ? (
            month.weeks.map((week) => (
              <WeekBlock
                exerciseLibrary={exerciseLibrary}
                key={week.id}
                onAddCircuitExercise={(dayId, workoutItemId) =>
                  onAddCircuitExercise(week.id, dayId, workoutItemId)
                }
                onAddDay={() => onAddDay(week.id)}
                onAddWorkoutItem={(dayId, type) => onAddWorkoutItem(week.id, dayId, type)}
                onDelete={() => onDeleteWeek(week)}
                onDeleteCircuitExercise={(dayId, workoutItemId, circuitExerciseId, label) =>
                  onDeleteCircuitExercise(
                    week.id,
                    dayId,
                    workoutItemId,
                    circuitExerciseId,
                    label
                  )
                }
                onDeleteDay={(day) => onDeleteDay(week.id, day)}
                onDeleteWorkoutItem={(dayId, workoutItemId, label) =>
                  onDeleteWorkoutItem(week.id, dayId, workoutItemId, label)
                }
                onEdit={() => onEditWeek(week)}
                onEditDay={(day) => onEditDay(week.id, day)}
                onMoveCircuitExercise={(dayId, workoutItemId, circuitExerciseId, direction) =>
                  onMoveCircuitExercise(
                    week.id,
                    dayId,
                    workoutItemId,
                    circuitExerciseId,
                    direction
                  )
                }
                onUpdateCircuitExercise={(dayId, workoutItemId, circuitExerciseId, patch) =>
                  onUpdateCircuitExercise(
                    week.id,
                    dayId,
                    workoutItemId,
                    circuitExerciseId,
                    patch
                  )
                }
                onUpdateCircuitItem={(dayId, workoutItemId, patch) =>
                  onUpdateCircuitItem(week.id, dayId, workoutItemId, patch)
                }
                onUpdateExerciseItem={(dayId, workoutItemId, patch) =>
                  onUpdateExerciseItem(week.id, dayId, workoutItemId, patch)
                }
                week={week}
              />
            ))
          ) : (
            <div className="rounded-md border border-dashed border-white/15 p-5 text-sm text-surface-muted">
              Add a week to define the structure of this month.
            </div>
          )}
        </div>
      ) : null}
    </Card>
  );
}
