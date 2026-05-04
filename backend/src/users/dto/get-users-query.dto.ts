import { IsEnum, IsOptional } from "class-validator";
import { Role } from "@prisma/client";

export class GetUsersQueryDto {
  @IsOptional()
  @IsEnum(Role)
  role?: Role;
}
