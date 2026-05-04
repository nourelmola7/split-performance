import { LeadStatus } from "@prisma/client";
import { IsEnum, IsOptional } from "class-validator";

export class GetLeadsQueryDto {
  @IsOptional()
  @IsEnum(LeadStatus)
  status?: LeadStatus;
}
