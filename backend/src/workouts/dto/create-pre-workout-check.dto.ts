import { Type } from "class-transformer";
import { IsInt, IsOptional, IsString, Max, Min } from "class-validator";

export class CreatePreWorkoutCheckDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  sleepQuality!: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  nutrition!: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  mood!: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  energy!: number;

  @IsOptional()
  @IsString()
  notes?: string;
}
