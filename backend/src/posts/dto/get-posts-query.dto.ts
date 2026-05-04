import { IsEnum, IsOptional } from "class-validator";
import { PostType } from "@prisma/client";

export class GetPostsQueryDto {
  @IsOptional()
  @IsEnum(PostType)
  type?: PostType;
}
