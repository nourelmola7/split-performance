import { IsUUID } from "class-validator";

export class AssignNutritionPlanDto {
  @IsUUID()
  playerId!: string;
}
