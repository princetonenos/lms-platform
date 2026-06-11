import { IsString, IsOptional } from 'class-validator';

export class ExamFiltersDto {
  @IsString()
  @IsOptional()
  yearId?: string;

  @IsString()
  @IsOptional()
  termId?: string;

  @IsString()
  @IsOptional()
  status?: string;
}
