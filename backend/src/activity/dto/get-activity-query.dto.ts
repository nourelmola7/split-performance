import { IsEnum, IsIn, IsOptional } from "class-validator";
import { Role } from "@prisma/client";

export class GetActivityQueryDto {
  @IsOptional()
  @IsEnum(Role)
  role?: Role;

  @IsOptional()
  @IsIn(["ONLINE", "OFFLINE"])
  status?: "ONLINE" | "OFFLINE";
}
