import { Type } from "class-transformer";
import { IsArray, IsInt, IsOptional, Min, ValidateNested } from "class-validator";

import { CreateMealDto } from "./create-meal.dto";

export class CreateNutritionDayDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  order?: number;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateMealDto)
  meals?: CreateMealDto[];
}
