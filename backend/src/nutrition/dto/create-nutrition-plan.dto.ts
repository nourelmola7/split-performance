import { Type } from "class-transformer";
import { IsArray, IsBoolean, IsOptional, IsString, ValidateNested } from "class-validator";

import { CreateNutritionDayDto } from "./create-nutrition-day.dto";

export class CreateNutritionPlanDto {
  @IsString()
  name!: string;

  @IsBoolean()
  isTemplate!: boolean;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateNutritionDayDto)
  days?: CreateNutritionDayDto[];
}
