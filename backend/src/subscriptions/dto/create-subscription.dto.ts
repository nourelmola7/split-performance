import { Type } from "class-transformer";
import {
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsUUID,
  Min
} from "class-validator";
import { SubscriptionStatus, SubscriptionType } from "@prisma/client";

export class CreateSubscriptionDto {
  @IsUUID()
  playerId!: string;

  @IsEnum(SubscriptionType)
  type!: SubscriptionType;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  totalSessions?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  totalMonths?: number;

  @IsDateString()
  nextRenewalDate!: string;

  @IsOptional()
  @IsEnum(SubscriptionStatus)
  status?: SubscriptionStatus;
}
