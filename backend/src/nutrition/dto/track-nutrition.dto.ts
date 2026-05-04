import { NutritionTrackingStatus } from "@prisma/client";
import { IsEnum, IsUUID } from "class-validator";

export class TrackNutritionDto {
  @IsUUID()
  playerId!: string;

  @IsUUID()
  dayId!: string;

  @IsUUID()
  mealId!: string;

  @IsEnum(NutritionTrackingStatus)
  status!: NutritionTrackingStatus;
}
