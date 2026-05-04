import { Type } from "class-transformer";
import { IsArray, IsInt, IsOptional, Min, ValidateNested } from "class-validator";

import { CreateExerciseDto } from "./create-exercise.dto";

export class CreatePlanDayDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  order?: number;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateExerciseDto)
  exercises?: CreateExerciseDto[];
}
