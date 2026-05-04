import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength
} from "class-validator";
import { PostType } from "@prisma/client";

export class CreatePostDto {
  @IsUrl()
  imageUrl!: string;

  @IsString()
  @MaxLength(5000)
  caption!: string;

  @IsEnum(PostType)
  type!: PostType;

  @IsOptional()
  @IsString()
  position?: string;

  @IsOptional()
  @IsString()
  competition?: string;

  @IsOptional()
  @IsDateString()
  date?: string;
}
