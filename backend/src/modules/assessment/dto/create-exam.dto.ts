import { IsString, IsOptional, IsDateString, IsObject } from 'class-validator';

export class CreateExamDto {
  @IsString()
  yearId!: string;

  @IsString()
  termId!: string;

  @IsString()
  examTypeId!: string;

  @IsString()
  name!: string;

  @IsDateString()
  startDate!: string;

  @IsDateString()
  endDate!: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsObject()
  @IsOptional()
  settings?: Record<string, unknown>;
}
