"use client";

import { useState } from "react";

import { ActionButtons } from "@/components/plans/ActionButtons";
import { WorkoutItem } from "@/components/plans/WorkoutItem";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type {
  CircuitExercise,
  CircuitWorkoutItem,
  ExerciseLibraryItem,
  ExerciseWorkoutItem,
  PlanDay,
  WorkoutItemType
} from "@/lib/plans/types";

type DayBlockProps = {
  day: PlanDay;
  exerciseLibrary: ExerciseLibraryItem[];
  onAddCircuitExercise: (workoutItemId: string) => void;
  onAddWorkoutItem: (type: WorkoutItemType) => void;
  onDelete: () => void;
  onDeleteCircuitExercise: (
    workoutItemId: string,
    circuitExerciseId: string,
    label: string
  ) => void;
  onDeleteWorkoutItem: (workoutItemId: string, label: string) => void;
  onEdit: () => void;
  onMoveCircuitExercise: (
    workoutItemId: string,
    circuitExerciseId: string,
    direction: "UP" | "DOWN"
  ) => void;
  onUpdateCircuitExercise: (
    workoutItemId: string,
    circuitExerciseId: string,
    patch: Partial<CircuitExercise>
  ) => void;
  onUpdateCircuitItem: (
    workoutItemId: string,
    patch: Partial<CircuitWorkoutItem>
  ) => void;
  onUpdateExerciseItem: (
    workoutItemId: string,
    patch: Partial<ExerciseWorkoutItem>
  ) => void;
};

export function DayBlock({
  day,
  exerciseLibrary,
  onAddCircuitExercise,
  onAddWorkoutItem,
  onDelete,
  onDeleteCircuitExercise,
  onDeleteWorkoutItem,
  onEdit,
  onMoveCircuitExercise,
  onUpdateCircuitExercise,
  onUpdateCircuitItem,
  onUpdateExerciseItem
}: DayBlockProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [editingWorkoutItemId, setEditingWorkoutItemId] = useState<string | null>(null);

  return (
    <Card className="border-white/10 bg-surface-black/60">
      <div className="flex items-center justify-between gap-4 p-4">
        <button
          className="min-w-0 flex-1 text-left"
          onClick={() => setIsOpen((current) => !current)}
          type="button"
        >
          <div className="text-xs font-black uppercase text-brand-orange">Day {day.order}</div>
          <h4 className="mt-1 truncate text-lg">
            {day.title?.trim() || "Workout Items"}
          </h4>
          <div className="mt-1 text-sm font-bold text-surface-muted">
            {isOpen ? "Collapse" : "Expand"}
          </div>
        </button>
        <ActionButtons
          deleteLabel={`Delete ${day.title?.trim() || `Day ${day.order}`}`}
          editLabel={`Edit ${day.title?.trim() || `Day ${day.order}`}`}
          onDelete={onDelete}
          onEdit={onEdit}
        />
      </div>

      {isOpen ? (
        <div className="space-y-4 border-t border-white/10 p-4">
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => onAddWorkoutItem("EXERCISE")} type="button">
              Add Exercise
            </Button>
            <Button onClick={() => onAddWorkoutItem("CIRCUIT")} type="button" variant="secondary">
              Add Circuit
            </Button>
          </div>

          {day.workoutItems.length > 0 ? (
            <div className="space-y-4">
              {day.workoutItems.map((item, index) => (
                <div
                  className={
                    editingWorkoutItemId === item.id
                      ? "space-y-3 rounded-md border border-brand-orange/45 bg-brand-orange/5 p-3"
                      : "space-y-3"
                  }
                  key={item.id}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="text-sm font-black text-white">
                      Item {index + 1}: {item.type === "EXERCISE" ? "Exercise" : "Circuit"}
                    </div>
                    <ActionButtons
                      deleteLabel={`Delete workout item ${index + 1}`}
                      editLabel={`Edit workout item ${index + 1}`}
                      onDelete={() =>
                        onDeleteWorkoutItem(
                          item.id,
                          `Item ${index + 1}: ${
                            item.type === "EXERCISE" ? "Exercise" : "Circuit"
                          }`
                        )
                      }
                      onEdit={() => setEditingWorkoutItemId(item.id)}
                    />
                  </div>
                  <WorkoutItem
                    exerciseLibrary={exerciseLibrary}
                    item={item}
                    onAddCircuitExercise={() => onAddCircuitExercise(item.id)}
                    onChangeCircuit={(patch) => onUpdateCircuitItem(item.id, patch)}
                    onChangeExercise={(patch) => onUpdateExerciseItem(item.id, patch)}
                    onDeleteCircuitExercise={(circuitExerciseId, label) =>
                      onDeleteCircuitExercise(item.id, circuitExerciseId, label)
                    }
                    onMoveCircuitExercise={(circuitExerciseId, direction) =>
                      onMoveCircuitExercise(item.id, circuitExerciseId, direction)
                    }
                    onUpdateCircuitExercise={(circuitExerciseId, patch) =>
                      onUpdateCircuitExercise(item.id, circuitExerciseId, patch)
                    }
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-md border border-dashed border-white/15 p-5 text-sm text-surface-muted">
              No workout items yet. Add an exercise or circuit to start building this day.
            </div>
          )}
        </div>
      ) : null}
    </Card>
  );
}
