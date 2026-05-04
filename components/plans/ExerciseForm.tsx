"use client";

import { SelectField } from "@/components/admin/SelectField";
import { Input } from "@/components/ui/Input";
import type {
  ExerciseLibraryItem,
  ExerciseTargetType,
  ExerciseWorkoutItem
} from "@/lib/plans/types";

type ExerciseFormProps = {
  exerciseLibrary: ExerciseLibraryItem[];
  item: ExerciseWorkoutItem;
  onChange: (patch: Partial<ExerciseWorkoutItem>) => void;
};

export function ExerciseForm({ exerciseLibrary, item, onChange }: ExerciseFormProps) {
  return (
    <div className="grid gap-4 rounded-md border border-white/10 bg-surface-ink p-4">
      <div className="grid gap-4 md:grid-cols-2">
        <SelectField
          id={`${item.id}-exercise`}
          label="Exercise"
          onChange={(event) => onChange({ exerciseId: event.target.value })}
          options={exerciseLibrary.map((exercise) => ({
            label: exercise.name,
            value: exercise.id
          }))}
          value={item.exerciseId}
        />
        <Input
          id={`${item.id}-sets`}
          label="Sets"
          onChange={(event) => onChange({ sets: event.target.value })}
          placeholder="4"
          type="text"
          value={item.sets}
        />
        <SelectField
          id={`${item.id}-target-type`}
          label="Target"
          onChange={(event) =>
            onChange({ targetType: event.target.value as ExerciseTargetType })
          }
          options={[
            { label: "Reps", value: "REPS" },
            { label: "Time", value: "TIME" }
          ]}
          value={item.targetType}
        />
        {item.targetType === "REPS" ? (
          <Input
            id={`${item.id}-reps`}
            label="Reps"
            onChange={(event) => onChange({ reps: event.target.value })}
            placeholder="8"
            type="text"
            value={item.reps}
          />
        ) : (
          <Input
            id={`${item.id}-time`}
            label="Time"
            onChange={(event) => onChange({ time: event.target.value })}
            placeholder="45s"
            type="text"
            value={item.time}
          />
        )}
        <Input
          id={`${item.id}-tempo`}
          label="Tempo"
          onChange={(event) => onChange({ tempo: event.target.value })}
          placeholder="3-1-1"
          type="text"
          value={item.tempo}
        />
        <Input
          id={`${item.id}-rest`}
          label="Rest"
          onChange={(event) => onChange({ rest: event.target.value })}
          placeholder="90s"
          type="text"
          value={item.rest}
        />
        <Input
          id={`${item.id}-intensity`}
          label="Intensity"
          onChange={(event) => onChange({ intensity: event.target.value })}
          placeholder="RPE 8"
          type="text"
          value={item.intensity}
        />
        <Input
          id={`${item.id}-video`}
          label="Video Override"
          onChange={(event) => onChange({ videoUrl: event.target.value })}
          placeholder="https://..."
          type="url"
          value={item.videoUrl}
        />
      </div>
      <Input
        id={`${item.id}-notes`}
        label="Notes"
        onChange={(event) => onChange({ notes: event.target.value })}
        placeholder="Coaching cues, constraints, or substitutions"
        type="text"
        value={item.notes}
      />
    </div>
  );
}
