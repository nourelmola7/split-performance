"use client";

import { useState } from "react";

import { DayBlock } from "@/components/plans/DayBlock";
import { ActionButtons } from "@/components/plans/ActionButtons";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type {
  CircuitExercise,
  CircuitWorkoutItem,
  ExerciseLibraryItem,
  ExerciseWorkoutItem,
  PlanDay,
  PlanWeek,
  WorkoutItemType
} from "@/lib/plans/types";

type WeekBlockProps = {
  exerciseLibrary: ExerciseLibraryItem[];
  onAddDay: () => void;
  onAddCircuitExercise: (dayId: string, workoutItemId: string) => void;
  onAddWorkoutItem: (dayId: string, type: WorkoutItemType) => void;
  onDelete: () => void;
  onDeleteCircuitExercise: (
    dayId: string,
    workoutItemId: string,
    circuitExerciseId: string,
    label: string
  ) => void;
  onDeleteDay: (day: PlanDay) => void;
  onDeleteWorkoutItem: (dayId: string, workoutItemId: string, label: string) => void;
  onEdit: () => void;
  onEditDay: (day: PlanDay) => void;
  onMoveCircuitExercise: (
    dayId: string,
    workoutItemId: string,
    circuitExerciseId: string,
    direction: "UP" | "DOWN"
  ) => void;
  onUpdateCircuitExercise: (
    dayId: string,
    workoutItemId: string,
    circuitExerciseId: string,
    patch: Partial<CircuitExercise>
  ) => void;
  onUpdateCircuitItem: (
    dayId: string,
    workoutItemId: string,
    patch: Partial<CircuitWorkoutItem>
  ) => void;
  onUpdateExerciseItem: (
    dayId: string,
    workoutItemId: string,
    patch: Partial<ExerciseWorkoutItem>
  ) => void;
  week: PlanWeek;
};

export function WeekBlock({
  exerciseLibrary,
  onAddCircuitExercise,
  onAddDay,
  onAddWorkoutItem,
  onDelete,
  onDeleteCircuitExercise,
  onDeleteDay,
  onDeleteWorkoutItem,
  onEdit,
  onEditDay,
  onMoveCircuitExercise,
  onUpdateCircuitExercise,
  onUpdateCircuitItem,
  onUpdateExerciseItem,
  week
}: WeekBlockProps) {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <Card className="border-white/10 bg-surface-charcoal">
      <div className="flex items-center justify-between gap-4 p-4">
        <button
          className="min-w-0 flex-1 text-left"
          onClick={() => setIsOpen((current) => !current)}
          type="button"
        >
          <div className="text-xs font-black uppercase text-brand-orange">Week {week.order}</div>
          <h3 className="mt-1 truncate text-xl">
            {week.title?.trim() || "Training Days"}
          </h3>
          <div className="mt-1 text-sm font-bold text-surface-muted">
            {isOpen ? "Collapse" : "Expand"}
          </div>
        </button>
        <ActionButtons
          deleteLabel={`Delete ${week.title?.trim() || `Week ${week.order}`}`}
          editLabel={`Edit ${week.title?.trim() || `Week ${week.order}`}`}
          onDelete={onDelete}
          onEdit={onEdit}
        />
      </div>

      {isOpen ? (
        <div className="space-y-4 border-t border-white/10 p-4">
          <Button onClick={onAddDay} type="button" variant="secondary">
            Add Day
          </Button>
          {week.days.length > 0 ? (
            week.days.map((day) => (
              <DayBlock
                day={day}
                exerciseLibrary={exerciseLibrary}
                key={day.id}
                onAddCircuitExercise={(workoutItemId) =>
                  onAddCircuitExercise(day.id, workoutItemId)
                }
                onAddWorkoutItem={(type) => onAddWorkoutItem(day.id, type)}
                onDelete={() => onDeleteDay(day)}
                onDeleteCircuitExercise={(workoutItemId, circuitExerciseId, label) =>
                  onDeleteCircuitExercise(day.id, workoutItemId, circuitExerciseId, label)
                }
                onDeleteWorkoutItem={(workoutItemId, label) =>
                  onDeleteWorkoutItem(day.id, workoutItemId, label)
                }
                onEdit={() => onEditDay(day)}
                onMoveCircuitExercise={(workoutItemId, circuitExerciseId, direction) =>
                  onMoveCircuitExercise(day.id, workoutItemId, circuitExerciseId, direction)
                }
                onUpdateCircuitExercise={(workoutItemId, circuitExerciseId, patch) =>
                  onUpdateCircuitExercise(day.id, workoutItemId, circuitExerciseId, patch)
                }
                onUpdateCircuitItem={(workoutItemId, patch) =>
                  onUpdateCircuitItem(day.id, workoutItemId, patch)
                }
                onUpdateExerciseItem={(workoutItemId, patch) =>
                  onUpdateExerciseItem(day.id, workoutItemId, patch)
                }
              />
            ))
          ) : (
            <div className="rounded-md border border-dashed border-white/15 p-5 text-sm text-surface-muted">
              Add a day to start programming this week.
            </div>
          )}
        </div>
      ) : null}
    </Card>
  );
}
