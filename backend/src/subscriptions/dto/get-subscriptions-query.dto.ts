import { IsEnum, IsOptional, IsUUID } from "class-validator";
import { SubscriptionStatus, SubscriptionType } from "@prisma/client";

export class GetSubscriptionsQueryDto {
  @IsOptional()
  @IsUUID()
  playerId?: string;

  @IsOptional()
  @IsEnum(SubscriptionType)
  type?: SubscriptionType;

  @IsOptional()
  @IsEnum(SubscriptionStatus)
  status?: SubscriptionStatus;
}
