"use client";

import { SelectField } from "@/components/admin/SelectField";
import { ActionButtons } from "@/components/plans/ActionButtons";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type {
  CircuitExercise,
  CircuitWorkoutItem,
  ExerciseLibraryItem
} from "@/lib/plans/types";

type CircuitFormProps = {
  exerciseLibrary: ExerciseLibraryItem[];
  item: CircuitWorkoutItem;
  onAddExercise: () => void;
  onChange: (patch: Partial<CircuitWorkoutItem>) => void;
  onDeleteExercise: (circuitExerciseId: string, label: string) => void;
  onMoveExercise: (circuitExerciseId: string, direction: "UP" | "DOWN") => void;
  onUpdateExercise: (
    circuitExerciseId: string,
    patch: Partial<CircuitExercise>
  ) => void;
};

export function CircuitForm({
  exerciseLibrary,
  item,
  onAddExercise,
  onChange,
  onDeleteExercise,
  onMoveExercise,
  onUpdateExercise
}: CircuitFormProps) {
  return (
    <div className="grid gap-4 rounded-md border border-brand-orange/30 bg-brand-orange/5 p-4">
      <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-end">
        <Input
          id={`${item.id}-circuit-rest`}
          label="Rest Between Circuits"
          onChange={(event) => onChange({ restBetweenCircuits: event.target.value })}
          placeholder="90s"
          type="text"
          value={item.restBetweenCircuits}
        />
        <Button onClick={onAddExercise} type="button" variant="secondary">
          Add Exercise
        </Button>
      </div>

      <div className="space-y-3">
        {item.exercises.length > 0 ? (
          item.exercises.map((exercise, index) => (
            <div
              className="grid gap-3 rounded-md border border-white/10 bg-surface-ink p-3 md:grid-cols-[4rem_1fr_auto_auto]"
              key={exercise.id}
            >
              <div className="flex h-11 items-center text-sm font-black text-brand-orange">
                #{exercise.order}
              </div>
              <SelectField
                id={`${exercise.id}-exercise`}
                onChange={(event) =>
                  onUpdateExercise(exercise.id, { exerciseId: event.target.value })
                }
                options={exerciseLibrary.map((libraryExercise) => ({
                  label: libraryExercise.name,
                  value: libraryExercise.id
                }))}
                value={exercise.exerciseId}
              />
              <div className="flex gap-2">
                <Button
                  disabled={index === 0}
                  onClick={() => onMoveExercise(exercise.id, "UP")}
                  type="button"
                  variant="secondary"
                >
                  Up
                </Button>
                <Button
                  disabled={index === item.exercises.length - 1}
                  onClick={() => onMoveExercise(exercise.id, "DOWN")}
                  type="button"
                  variant="secondary"
                >
                  Down
                </Button>
              </div>
              <ActionButtons
                deleteLabel={`Delete circuit exercise ${exercise.order}`}
                onDelete={() =>
                  onDeleteExercise(exercise.id, `Circuit exercise ${exercise.order}`)
                }
              />
            </div>
          ))
        ) : (
          <div className="rounded-md border border-white/10 bg-surface-ink p-4 text-sm text-surface-muted">
            Add exercises to build this circuit.
          </div>
        )}
      </div>
    </div>
  );
}
