import { Type } from "class-transformer";
import {
  IsOptional,
  IsString,
  MinLength,
  ValidateNested
} from "class-validator";

import {
  CreatePlayerProfileDto,
  CreateUserSubscriptionDto
} from "./create-user.dto";

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  name?: string;

  @IsOptional()
  @IsString()
  @MinLength(3)
  username?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => CreatePlayerProfileDto)
  playerProfile?: CreatePlayerProfileDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => CreateUserSubscriptionDto)
  subscription?: CreateUserSubscriptionDto;
}
