import { IsOptional, IsString } from "class-validator";

export class GetPlayersQueryDto {
  @IsOptional()
  @IsString()
  search?: string;
}
