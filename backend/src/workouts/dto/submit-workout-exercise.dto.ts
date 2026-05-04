import { Type } from "class-transformer";
import { IsInt, IsOptional, IsString, IsUUID, Min } from "class-validator";

export class SubmitWorkoutExerciseDto {
  @IsUUID()
  exerciseId!: string;

  @IsOptional()
  @Type(() => Number)
  @Min(0)
  weight?: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  reps!: number;

  @IsOptional()
  @IsString()
  notes?: string;
}
