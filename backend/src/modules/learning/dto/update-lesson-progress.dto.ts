import { IsString, IsOptional, IsNumber } from 'class-validator';

export class UpdateLessonProgressDto {
  @IsString()
  @IsOptional()
  status?: string;

  @IsNumber()
  @IsOptional()
  progressPct?: number;

  @IsNumber()
  @IsOptional()
  timeSpentSec?: number;
}
