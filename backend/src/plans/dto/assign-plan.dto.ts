import { IsUUID } from "class-validator";

export class AssignPlanDto {
  @IsUUID()
  playerId!: string;
}
