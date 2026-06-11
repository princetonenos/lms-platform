import { IsString, IsOptional } from 'class-validator';

export class QuizFiltersDto {
  @IsString()
  @IsOptional()
  courseId?: string;

  @IsString()
  @IsOptional()
  status?: string;
}
