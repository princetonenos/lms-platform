import { IsString, IsOptional, IsBoolean, IsArray, IsNumber } from 'class-validator';

class GradingLevelDto {
  @IsString()
  name!: string;

  @IsNumber()
  minScore!: number;

  @IsNumber()
  maxScore!: number;

  @IsNumber()
  @IsOptional()
  gradePoint?: number;

  @IsString()
  @IsOptional()
  color?: string;

  @IsString()
  @IsOptional()
  description?: string;
}

export class CreateGradingScaleDto {
  @IsString()
  name!: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsBoolean()
  @IsOptional()
  isDefault?: boolean;

  @IsArray()
  levels!: GradingLevelDto[];
}
