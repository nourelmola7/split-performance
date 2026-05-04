import { IsOptional, IsString, IsUrl, MaxLength } from "class-validator";

export class CreateExerciseDto {
  @IsString()
  @MaxLength(150)
  name!: string;

  @IsOptional()
  @IsUrl()
  @MaxLength(2048)
  videoUrl?: string;
}
