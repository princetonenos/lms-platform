import { IsString, IsOptional } from 'class-validator';

export class GradebookFiltersDto {
  @IsString()
  @IsOptional()
  yearId?: string;

  @IsString()
  @IsOptional()
  termId?: string;

  @IsString()
  @IsOptional()
  subjectId?: string;
}
