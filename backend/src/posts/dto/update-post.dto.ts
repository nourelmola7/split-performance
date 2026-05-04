import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength
} from "class-validator";
import { PostType } from "@prisma/client";

export class UpdatePostDto {
  @IsOptional()
  @IsUrl()
  imageUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  caption?: string;

  @IsOptional()
  @IsEnum(PostType)
  type?: PostType;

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
