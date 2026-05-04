import { IsOptional, IsUUID } from "class-validator";

export class GetPaymentsQueryDto {
  @IsOptional()
  @IsUUID()
  playerId?: string;
}
