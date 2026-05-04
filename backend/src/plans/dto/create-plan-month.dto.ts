import { Type } from "class-transformer";
import { IsArray, IsInt, IsOptional, Min, ValidateNested } from "class-validator";

import { CreatePlanWeekDto } from "./create-plan-week.dto";

export class CreatePlanMonthDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  order?: number;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreatePlanWeekDto)
  weeks?: CreatePlanWeekDto[];
}
