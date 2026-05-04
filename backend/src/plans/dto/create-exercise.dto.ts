import { Type } from "class-transformer";
import { IsInt, IsOptional, IsString, Min, ValidateIf } from "class-validator";

export class CreateExerciseDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  order?: number;

  @IsString()
  name!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  sets!: number;

  @ValidateIf((value: CreateExerciseDto) => !value.time)
  @Type(() => Number)
  @IsInt()
  @Min(1)
  reps?: number;

  @ValidateIf((value: CreateExerciseDto) => value.reps == null)
  @IsString()
  time?: string;

  @IsOptional()
  @IsString()
  rest?: string;

  @IsOptional()
  @IsString()
  intensity?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
