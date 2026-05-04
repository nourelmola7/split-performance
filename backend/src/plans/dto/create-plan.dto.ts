import { Type } from "class-transformer";
import { IsArray, IsBoolean, IsOptional, IsString, ValidateNested } from "class-validator";

import { CreatePlanMonthDto } from "./create-plan-month.dto";

export class CreatePlanDto {
  @IsString()
  name!: string;

  @IsBoolean()
  isTemplate!: boolean;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreatePlanMonthDto)
  months?: CreatePlanMonthDto[];
}
