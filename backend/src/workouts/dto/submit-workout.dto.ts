import { Type } from "class-transformer";
import { IsArray, IsUUID, ValidateNested } from "class-validator";

import { SubmitWorkoutExerciseDto } from "./submit-workout-exercise.dto";

export class SubmitWorkoutDto {
  @IsUUID()
  playerId!: string;

  @IsUUID()
  planId!: string;

  @IsUUID()
  dayId!: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SubmitWorkoutExerciseDto)
  exercises!: SubmitWorkoutExerciseDto[];
}
