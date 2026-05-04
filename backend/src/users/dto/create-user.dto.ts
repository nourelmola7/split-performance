import { Type } from "class-transformer";
import {
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Min,
  MinLength,
  ValidateNested
} from "class-validator";
import { PlayerStatus, Role, SubscriptionStatus, SubscriptionType } from "@prisma/client";

export class CreatePlayerProfileDto {
  @IsString()
  @MinLength(2)
  service!: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  age?: number;

  @IsOptional()
  @IsString()
  sportType?: string;

  @IsOptional()
  @IsString()
  nearestCompetition?: string;

  @IsOptional()
  @IsString()
  injuryNotes?: string;

  @IsOptional()
  @IsString()
  bio?: string;

  @IsOptional()
  @IsEnum(PlayerStatus)
  status?: PlayerStatus;

  @IsOptional()
  @IsUUID()
  coachUserId?: string;
}

export class CreateUserSubscriptionDto {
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

export class CreateUserDto {
  @IsString()
  @MinLength(2)
  name!: string;

  @IsString()
  @MinLength(3)
  username!: string;

  @IsString()
  @MinLength(8)
  password!: string;

  @IsEnum(Role)
  role!: Role;

  @IsOptional()
  @ValidateNested()
  @Type(() => CreatePlayerProfileDto)
  playerProfile?: CreatePlayerProfileDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => CreateUserSubscriptionDto)
  subscription?: CreateUserSubscriptionDto;
}
