import { IsString, IsOptional } from 'class-validator';

export class AssignmentFiltersDto {
  @IsString()
  @IsOptional()
  courseId?: string;

  @IsString()
  @IsOptional()
  status?: string;
}
