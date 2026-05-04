"use client";

import { CircuitForm } from "@/components/plans/CircuitForm";
import { ExerciseForm } from "@/components/plans/ExerciseForm";
import type {
  CircuitExercise,
  CircuitWorkoutItem,
  ExerciseLibraryItem,
  ExerciseWorkoutItem,
  PlanWorkoutItem
} from "@/lib/plans/types";

type WorkoutItemProps = {
  exerciseLibrary: ExerciseLibraryItem[];
  item: PlanWorkoutItem;
  onAddCircuitExercise: () => void;
  onChangeCircuit: (patch: Partial<CircuitWorkoutItem>) => void;
  onChangeExercise: (patch: Partial<ExerciseWorkoutItem>) => void;
  onDeleteCircuitExercise: (circuitExerciseId: string, label: string) => void;
  onMoveCircuitExercise: (circuitExerciseId: string, direction: "UP" | "DOWN") => void;
  onUpdateCircuitExercise: (
    circuitExerciseId: string,
    patch: Partial<CircuitExercise>
  ) => void;
};

export function WorkoutItem({
  exerciseLibrary,
  item,
  onAddCircuitExercise,
  onChangeCircuit,
  onChangeExercise,
  onDeleteCircuitExercise,
  onMoveCircuitExercise,
  onUpdateCircuitExercise
}: WorkoutItemProps) {
  if (item.type === "CIRCUIT") {
    return (
      <CircuitForm
        exerciseLibrary={exerciseLibrary}
        item={item}
        onAddExercise={onAddCircuitExercise}
        onChange={onChangeCircuit}
        onDeleteExercise={onDeleteCircuitExercise}
        onMoveExercise={onMoveCircuitExercise}
        onUpdateExercise={onUpdateCircuitExercise}
      />
    );
  }

  return <ExerciseForm exerciseLibrary={exerciseLibrary} item={item} onChange={onChangeExercise} />;
}
