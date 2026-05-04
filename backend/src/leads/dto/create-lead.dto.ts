import { Type } from "class-transformer";
import { IsInt, IsString, MaxLength, Min, MinLength } from "class-validator";

export class CreateLeadDto {
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  age!: number;

  @IsString()
  @MinLength(5)
  @MaxLength(40)
  phone!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(100)
  sport!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(160)
  competition!: string;

  @IsString()
  @MaxLength(500)
  injury!: string;

  @IsString()
  @MaxLength(2000)
  notes!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(100)
  service!: string;
}
